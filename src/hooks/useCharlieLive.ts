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

  const cleanupAudioAndSocket = useCallback(() => {
    isReadyRef.current = false;
    pendingPromptRef.current = null;
    currentInputIdRef.current = null;
    currentOutputIdRef.current = null;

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

    if (wsRef.current) {
      const socket = wsRef.current;
      wsRef.current = null;
      socket.onopen = null;
      socket.onmessage = null;
      socket.onerror = null;
      socket.onclose = null;
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close();
      }
    }
  }, [stopPlayback]);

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

  const connect = useCallback(
    async (initialPrompt?: string) => {
      if (wsRef.current && (status === 'connecting' || status === 'listening' || status === 'speaking')) {
        return;
      }

      cleanupAudioAndSocket();
      setErrorMessage(null);
      setStatus('connecting');
      setIsMuted(false);
      isMutedRef.current = false;
      pendingPromptRef.current = initialPrompt ?? null;

      try {
        const outputCtx = new AudioContext({ sampleRate: 24000 });
        outputAudioCtxRef.current = outputCtx;
        if (outputCtx.state === 'suspended') {
          await outputCtx.resume();
        }

        const outputAnalyser = outputCtx.createAnalyser();
        outputAnalyser.fftSize = 256;
        outputAnalyser.connect(outputCtx.destination);
        outputAnalyserRef.current = outputAnalyser;

        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          mediaStreamRef.current = stream;

          const inputCtx = new AudioContext({ sampleRate: 16000 });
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
            if (
              isMutedRef.current ||
              !isReadyRef.current ||
              !wsRef.current ||
              wsRef.current.readyState !== WebSocket.OPEN
            ) {
              return;
            }
            const rawChannel = event.inputBuffer.getChannelData(0);
            const resampled = downsampleBuffer(rawChannel, inputCtx.sampleRate, 16000);
            const base64Audio = float32ToBase64Pcm16(resampled);
            wsRef.current.send(JSON.stringify({ type: 'audio', data: base64Audio }));
          };
        } catch (micError) {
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

        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(`${protocol}//${window.location.host}/api/live`);
        wsRef.current = ws;

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data as string) as {
              type?: string;
              data?: string;
              text?: string;
              finished?: boolean;
              message?: string;
            };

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
                ws.send(JSON.stringify({ type: 'text', text: promptToSend }));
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
          } catch (err) {
            console.error('Error parsing Live API WebSocket payload:', err);
          }
        };

        ws.onerror = () => {
          setErrorMessage('Unable to reach Charlie right now. Please try again.');
          setStatus('error');
          cleanupAudioAndSocket();
        };

        ws.onclose = () => {
          if (wsRef.current === ws) {
            cleanupAudioAndSocket();
            setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
          }
        };
      } catch (err) {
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
    [appendTranscriptDelta, cleanupAudioAndSocket, playPcmChunk, status, stopPlayback]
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

      if (
        wsRef.current &&
        wsRef.current.readyState === WebSocket.OPEN &&
        isReadyRef.current
      ) {
        currentInputIdRef.current = null;
        currentOutputIdRef.current = null;
        setTranscript((prev) => [
          ...prev,
          { id: createId(), speaker: 'user', text: trimmed },
        ]);
        wsRef.current.send(JSON.stringify({ type: 'text', text: trimmed }));
      } else {
        await connect(trimmed);
      }
    },
    [connect]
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
