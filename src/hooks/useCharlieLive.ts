import { useCallback, useEffect, useRef, useState } from 'react';

export type CharlieStatus =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'speaking'
  | 'error';

export interface TranscriptEntry {
  id: string;
  speaker: 'user' | 'charlie';
  text: string;
}

interface LiveServerPayload {
  type?: string;
  data?: string;
  text?: string;
  finished?: boolean;
  message?: string;
}

function createAudioContext(preferredSampleRate: number): AudioContext {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Web Audio is not supported on this browser.');
  }
  try {
    return new AudioCtx({ sampleRate: preferredSampleRate });
  } catch {
    return new AudioCtx();
  }
}

function downsampleBuffer(
  buffer: Float32Array,
  inputSampleRate: number,
  targetSampleRate: number
): Float32Array {
  if (inputSampleRate === targetSampleRate) {
    return buffer;
  }
  const ratio = inputSampleRate / targetSampleRate;
  const newLength = Math.round(buffer.length / ratio);
  const result = new Float32Array(newLength);
  let offsetResult = 0;
  let offsetBuffer = 0;
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
      accum += buffer[i];
      count++;
    }
    result[offsetResult] = count > 0 ? accum / count : 0;
    offsetResult++;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
}

function float32ToBase64Pcm16(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const float32 = new Float32Array(new ArrayBuffer((bytes.byteLength / 2) * 4));
  for (let i = 0; i < float32.length; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useCharlieLive() {
  const [status, setStatus] = useState<CharlieStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const transportModeRef = useRef<'none' | 'ws' | 'http'>('none');
  const httpSessionIdRef = useRef<string | null>(null);
  const httpAbortRef = useRef<AbortController | null>(null);
  const httpPendingPcmRef = useRef<Float32Array[]>([]);
  const httpAudioSendingRef = useRef<boolean>(false);
  const sessionTokenRef = useRef<number>(0);

  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const silentGainRef = useRef<GainNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isMutedRef = useRef<boolean>(false);
  const pendingPromptRef = useRef<string | null>(null);
  const currentInputIdRef = useRef<string | null>(null);
  const currentOutputIdRef = useRef<string | null>(null);
  const isReadyRef = useRef<boolean>(false);

  const stopPlayback = useCallback(() => {
    activeSourcesRef.current.forEach((source) => {
      try {
        source.stop();
      } catch {
        // Ignore already stopped sources
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const closeTransportsOnly = useCallback(() => {
    transportModeRef.current = 'none';
    isReadyRef.current = false;

    if (wsRef.current) {
      const socket = wsRef.current;
      wsRef.current = null;
      socket.onopen = null;
      socket.onmessage = null;
      socket.onerror = null;
      socket.onclose = null;
      if (
        socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING
      ) {
        socket.close();
      }
    }

    if (httpAbortRef.current) {
      httpAbortRef.current.abort();
      httpAbortRef.current = null;
    }

    if (httpSessionIdRef.current) {
      const sessionIdToClose = httpSessionIdRef.current;
      httpSessionIdRef.current = null;
      fetch('/api/live/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ sessionId: sessionIdToClose }),
        keepalive: true,
      }).catch(() => undefined);
    }

    httpPendingPcmRef.current = [];
    httpAudioSendingRef.current = false;
  }, []);

  const cleanupAudioAndSocket = useCallback(() => {
    sessionTokenRef.current += 1;
    pendingPromptRef.current = null;
    currentInputIdRef.current = null;
    currentOutputIdRef.current = null;

    closeTransportsOnly();
    stopPlayback();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }

    if (silentGainRef.current) {
      try {
        silentGainRef.current.disconnect();
      } catch {
        // Ignore
      }
      silentGainRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => undefined);
      inputAudioCtxRef.current = null;
    }

    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => undefined);
      outputAudioCtxRef.current = null;
    }

    inputAnalyserRef.current = null;
    outputAnalyserRef.current = null;
  }, [closeTransportsOnly, stopPlayback]);

  const appendTranscriptDelta = useCallback(
    (speaker: 'user' | 'charlie', delta: string) => {
      if (!delta) return;
      const refToUse = speaker === 'user' ? currentInputIdRef : currentOutputIdRef;

      setTranscript((prev) => {
        const currentId = refToUse.current;
        if (currentId) {
          return prev.map((entry) =>
            entry.id === currentId
              ? { ...entry, text: entry.text + delta }
              : entry
          );
        }
        const newId = createId();
        refToUse.current = newId;
        return [...prev, { id: newId, speaker, text: delta }];
      });
    },
    []
  );

  const playPcmChunk = useCallback((base64Data: string) => {
    const ctx = outputAudioCtxRef.current;
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }

    const float32 = base64Pcm16ToFloat32(base64Data);
    if (float32.length === 0) return;

    const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
    audioBuffer.copyToChannel(float32, 0);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;

    if (outputAnalyserRef.current) {
      source.connect(outputAnalyserRef.current);
    } else {
      source.connect(ctx.destination);
    }

    const now = ctx.currentTime;
    if (nextStartTimeRef.current < now) {
      nextStartTimeRef.current = now + 0.02;
    }

    const startTime = nextStartTimeRef.current;
    nextStartTimeRef.current = startTime + audioBuffer.duration;

    activeSourcesRef.current.add(source);
    setStatus('speaking');

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0 && isReadyRef.current) {
        setStatus('listening');
      }
    };

    source.start(startTime);
  }, []);

  const sendTextOverActiveTransport = useCallback(async (text: string) => {
    if (
      transportModeRef.current === 'ws' &&
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN
    ) {
      wsRef.current.send(JSON.stringify({ type: 'text', text }));
      return;
    }
    if (transportModeRef.current === 'http' && httpSessionIdRef.current) {
      await fetch('/api/live/input', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          sessionId: httpSessionIdRef.current,
          type: 'text',
          text,
        }),
      });
    }
  }, []);

  const flushHttpAudio = useCallback(async () => {
    if (httpAudioSendingRef.current) return;
    httpAudioSendingRef.current = true;
    try {
      while (
        httpPendingPcmRef.current.length > 0 &&
        transportModeRef.current === 'http' &&
        isReadyRef.current &&
        httpSessionIdRef.current
      ) {
        const chunks = httpPendingPcmRef.current.splice(
          0,
          httpPendingPcmRef.current.length
        );
        let totalLength = 0;
        for (const chunk of chunks) {
          totalLength += chunk.length;
        }
        if (totalLength === 0) continue;

        const merged = new Float32Array(totalLength);
        let offset = 0;
        for (const chunk of chunks) {
          merged.set(chunk, offset);
          offset += chunk.length;
        }

        const base64Audio = float32ToBase64Pcm16(merged);
        const res = await fetch('/api/live/input', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            sessionId: httpSessionIdRef.current,
            type: 'audio',
            data: base64Audio,
          }),
        });
        if (!res.ok) {
          break;
        }
      }
    } catch {
      // Transient audio upload errors are ignored; stream lifecycle handles disconnects
    } finally {
      httpAudioSendingRef.current = false;
    }
  }, []);

  const handleServerPayload = useCallback(
    (msg: LiveServerPayload, token: number) => {
      if (token !== sessionTokenRef.current) return;

      if (msg.type === 'ready') {
        isReadyRef.current = true;
        setStatus('listening');
        if (pendingPromptRef.current) {
          const promptToSend = pendingPromptRef.current;
          pendingPromptRef.current = null;
          setTranscript((prev) => [
            ...prev,
            { id: createId(), speaker: 'user', text: promptToSend },
          ]);
          void sendTextOverActiveTransport(promptToSend);
        }
      } else if (msg.type === 'audio' && msg.data) {
        playPcmChunk(msg.data);
      } else if (msg.type === 'interrupted') {
        stopPlayback();
        currentOutputIdRef.current = null;
        if (isReadyRef.current) {
          setStatus('listening');
        }
      } else if (msg.type === 'inputTranscript' && msg.text) {
        appendTranscriptDelta('user', msg.text);
        if (msg.finished) {
          currentInputIdRef.current = null;
        }
      } else if (msg.type === 'outputTranscript' && msg.text) {
        currentInputIdRef.current = null;
        appendTranscriptDelta('charlie', msg.text);
        if (msg.finished) {
          currentOutputIdRef.current = null;
        }
      } else if (msg.type === 'turnComplete') {
        currentInputIdRef.current = null;
        currentOutputIdRef.current = null;
        if (activeSourcesRef.current.size === 0 && isReadyRef.current) {
          setStatus('listening');
        }
      } else if (msg.type === 'error') {
        setErrorMessage(msg.message ?? 'Charlie encountered a connection error.');
        setStatus('error');
        cleanupAudioAndSocket();
      } else if (msg.type === 'closed') {
        cleanupAudioAndSocket();
        setStatus('idle');
      }
    },
    [
      appendTranscriptDelta,
      cleanupAudioAndSocket,
      playPcmChunk,
      sendTextOverActiveTransport,
      stopPlayback,
    ]
  );

  const connectHttpStream = useCallback(
    async (token: number) => {
      if (token !== sessionTokenRef.current) return;

      try {
        transportModeRef.current = 'http';
        const abortController = new AbortController();
        httpAbortRef.current = abortController;

        const sessionRes = await fetch('/api/live/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          signal: abortController.signal,
        });

        if (!sessionRes.ok) {
          let serverMsg = 'Unable to reach Charlie right now. Please try again.';
          try {
            const errJson = (await sessionRes.json()) as { error?: string };
            if (errJson?.error) serverMsg = errJson.error;
          } catch {
            // Non-JSON response (e.g. proxy error)
          }
          throw new Error(serverMsg);
        }

        const { sessionId } = (await sessionRes.json()) as { sessionId?: string };
        if (!sessionId || token !== sessionTokenRef.current) {
          return;
        }
        httpSessionIdRef.current = sessionId;

        const streamRes = await fetch(
          `/api/live/stream?sessionId=${encodeURIComponent(sessionId)}`,
          {
            method: 'GET',
            headers: { Accept: 'text/event-stream' },
            credentials: 'same-origin',
            signal: abortController.signal,
          }
        );

        if (!streamRes.ok || !streamRes.body) {
          throw new Error('Unable to reach Charlie right now. Please try again.');
        }

        const reader = streamRes.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (token === sessionTokenRef.current) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let boundaryIndex = buffer.indexOf('\n\n');
          while (boundaryIndex !== -1) {
            const rawEvent = buffer.slice(0, boundaryIndex);
            buffer = buffer.slice(boundaryIndex + 2);

            const lines = rawEvent.split('\n');
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const jsonText = line.slice(6);
                try {
                  const payload = JSON.parse(jsonText) as LiveServerPayload;
                  handleServerPayload(payload, token);
                } catch {
                  // Ignore malformed SSE event
                }
              }
            }
            boundaryIndex = buffer.indexOf('\n\n');
          }
        }

        if (token === sessionTokenRef.current) {
          cleanupAudioAndSocket();
          setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
        }
      } catch (err) {
        if (
          token !== sessionTokenRef.current ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Unable to reach Charlie right now. Please try again.';
        setErrorMessage(message);
        setStatus('error');
        cleanupAudioAndSocket();
      }
    },
    [cleanupAudioAndSocket, handleServerPayload]
  );

  const connectWebSocketWithFallback = useCallback(
    (token: number) => {
      if (token !== sessionTokenRef.current) return;

      transportModeRef.current = 'ws';
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/live`);
      wsRef.current = ws;

      let settled = false;
      let fellBack = false;

      const triggerHttpFallback = () => {
        if (fellBack || settled || token !== sessionTokenRef.current) return;
        fellBack = true;
        window.clearTimeout(handshakeTimer);
        closeTransportsOnly();
        void connectHttpStream(token);
      };

      const handshakeTimer = window.setTimeout(() => {
        if (!settled && token === sessionTokenRef.current) {
          triggerHttpFallback();
        }
      }, 4500);

      ws.onmessage = (event) => {
        if (token !== sessionTokenRef.current) return;
        try {
          const msg = JSON.parse(event.data as string) as LiveServerPayload;
          if (msg.type === 'ready') {
            settled = true;
            window.clearTimeout(handshakeTimer);
          } else if (msg.type === 'error' && !settled) {
            settled = true;
            window.clearTimeout(handshakeTimer);
          }
          handleServerPayload(msg, token);
        } catch (err) {
          console.error('Error parsing Live API WebSocket payload:', err);
        }
      };

      ws.onerror = () => {
        if (token !== sessionTokenRef.current) return;
        if (!settled) {
          triggerHttpFallback();
          return;
        }
        setErrorMessage('Unable to reach Charlie right now. Please try again.');
        setStatus('error');
        cleanupAudioAndSocket();
      };

      ws.onclose = () => {
        window.clearTimeout(handshakeTimer);
        if (token !== sessionTokenRef.current || fellBack) return;
        if (!settled) {
          triggerHttpFallback();
          return;
        }
        if (wsRef.current === ws) {
          cleanupAudioAndSocket();
          setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
        }
      };
    },
    [
      cleanupAudioAndSocket,
      closeTransportsOnly,
      connectHttpStream,
      handleServerPayload,
    ]
  );

  const connect = useCallback(
    async (initialPrompt?: string) => {
      if (
        (transportModeRef.current !== 'none') &&
        (status === 'connecting' || status === 'listening' || status === 'speaking')
      ) {
        return;
      }

      cleanupAudioAndSocket();
      const token = ++sessionTokenRef.current;

      setErrorMessage(null);
      setStatus('connecting');
      setIsMuted(false);
      isMutedRef.current = false;
      pendingPromptRef.current = initialPrompt ?? null;

      try {
        // Create and unlock output AudioContext synchronously inside user tap gesture (required for iOS Safari)
        const outputCtx = createAudioContext(24000);
        outputAudioCtxRef.current = outputCtx;

        const outputAnalyser = outputCtx.createAnalyser();
        outputAnalyser.fftSize = 256;
        outputAnalyser.connect(outputCtx.destination);
        outputAnalyserRef.current = outputAnalyser;

        if (outputCtx.state === 'suspended') {
          void outputCtx.resume();
        }
        try {
          const silentBuffer = outputCtx.createBuffer(1, 1, outputCtx.sampleRate);
          const silentSource = outputCtx.createBufferSource();
          silentSource.buffer = silentBuffer;
          silentSource.connect(outputAnalyser);
          silentSource.start(0);
        } catch {
          // Ignore silent unlock failure
        }

        try {
          if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error('Microphone API unavailable');
          }
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          if (token !== sessionTokenRef.current) {
            stream.getTracks().forEach((track) => track.stop());
            return;
          }
          mediaStreamRef.current = stream;

          const inputCtx = createAudioContext(16000);
          inputAudioCtxRef.current = inputCtx;
          if (inputCtx.state === 'suspended') {
            await inputCtx.resume();
          }

          const inputAnalyser = inputCtx.createAnalyser();
          inputAnalyser.fftSize = 256;
          inputAnalyserRef.current = inputAnalyser;

          const source = inputCtx.createMediaStreamSource(stream);
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          const silentGain = inputCtx.createGain();
          silentGain.gain.value = 0;

          processorRef.current = processor;
          silentGainRef.current = silentGain;

          source.connect(inputAnalyser);
          inputAnalyser.connect(processor);
          processor.connect(silentGain);
          silentGain.connect(inputCtx.destination);

          processor.onaudioprocess = (event) => {
            if (isMutedRef.current || !isReadyRef.current) {
              return;
            }
            const rawChannel = event.inputBuffer.getChannelData(0);
            const resampled = downsampleBuffer(rawChannel, inputCtx.sampleRate, 16000);

            if (
              transportModeRef.current === 'ws' &&
              wsRef.current &&
              wsRef.current.readyState === WebSocket.OPEN
            ) {
              const base64Audio = float32ToBase64Pcm16(resampled);
              wsRef.current.send(JSON.stringify({ type: 'audio', data: base64Audio }));
            } else if (
              transportModeRef.current === 'http' &&
              httpSessionIdRef.current
            ) {
              httpPendingPcmRef.current.push(new Float32Array(resampled));
              if (httpPendingPcmRef.current.length > 8) {
                httpPendingPcmRef.current.shift();
              }
              void flushHttpAudio();
            }
          };
        } catch (micError) {
          if (token !== sessionTokenRef.current) return;
          setIsMuted(true);
          isMutedRef.current = true;
          if (!initialPrompt) {
            const micMsg =
              micError instanceof DOMException && micError.name === 'NotAllowedError'
                ? 'Microphone access was blocked — you can still type or click a prompt to hear Charlie.'
                : 'No microphone detected — you can still type or click a prompt to hear Charlie.';
            setErrorMessage(micMsg);
          }
        }

        if (token !== sessionTokenRef.current) return;

        if (typeof WebSocket !== 'undefined') {
          connectWebSocketWithFallback(token);
        } else {
          void connectHttpStream(token);
        }
      } catch (err) {
        if (token !== sessionTokenRef.current) return;
        const message =
          err instanceof DOMException && err.name === 'NotAllowedError'
            ? 'Microphone access is required for voice conversations. Please allow microphone access and try again.'
            : err instanceof Error
              ? err.message
              : 'Could not initialize audio session.';
        setErrorMessage(message);
        setStatus('error');
        cleanupAudioAndSocket();
      }
    },
    [
      cleanupAudioAndSocket,
      connectHttpStream,
      connectWebSocketWithFallback,
      flushHttpAudio,
      status,
    ]
  );

  const disconnect = useCallback(() => {
    cleanupAudioAndSocket();
    setStatus('idle');
    setErrorMessage(null);
  }, [cleanupAudioAndSocket]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      return next;
    });
  }, []);

  const sendTextPrompt = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      if (isReadyRef.current && transportModeRef.current !== 'none') {
        currentInputIdRef.current = null;
        currentOutputIdRef.current = null;
        setTranscript((prev) => [
          ...prev,
          { id: createId(), speaker: 'user', text: trimmed },
        ]);
        await sendTextOverActiveTransport(trimmed);
      } else if (status === 'connecting') {
        pendingPromptRef.current = trimmed;
      } else {
        await connect(trimmed);
      }
    },
    [connect, sendTextOverActiveTransport, status]
  );

  const clearTranscript = useCallback(() => {
    setTranscript([]);
  }, []);

  const getAudioLevels = useCallback((): { input: number; output: number } => {
    const computeLevel = (analyser: AnalyserNode | null): number => {
      if (!analyser) return 0;
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      return Math.min(1, Math.sqrt(sum / data.length) * 3.2);
    };

    return {
      input: isMutedRef.current ? 0 : computeLevel(inputAnalyserRef.current),
      output: computeLevel(outputAnalyserRef.current),
    };
  }, []);

  useEffect(() => {
    return () => {
      cleanupAudioAndSocket();
    };
  }, [cleanupAudioAndSocket]);

  return {
    status,
    isMuted,
    errorMessage,
    transcript,
    connect,
    disconnect,
    toggleMute,
    sendTextPrompt,
    clearTranscript,
    getAudioLevels,
  };
}
