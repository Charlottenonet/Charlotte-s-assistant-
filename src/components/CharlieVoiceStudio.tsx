import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Volume2,
} from 'lucide-react';
import { CHARLIE_STARTERS } from '../data/charlotteProfile';
import type { CharlieStatus, TranscriptEntry } from '../hooks/useCharlieLive';
import { AcousticOrb } from './AcousticOrb';

interface CharlieVoiceStudioProps {
  status: CharlieStatus;
  isMuted: boolean;
  errorMessage: string | null;
  transcript: TranscriptEntry[];
  onConnect: () => Promise<void>;
  onDisconnect: () => void;
  onToggleMute: () => void;
  onSendText: (text: string) => Promise<void>;
  onClearTranscript: () => void;
  getAudioLevels: () => { input: number; output: number };
}

export function CharlieVoiceStudio({
  status,
  isMuted,
  errorMessage,
  transcript,
  onConnect,
  onDisconnect,
  onToggleMute,
  onSendText,
  onClearTranscript,
  getAudioLevels,
}: CharlieVoiceStudioProps) {
  const [textInput, setTextInput] = useState('');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  const isActive = status === 'listening' || status === 'speaking';
  const isConnecting = status === 'connecting';

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [transcript]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const message = textInput;
    setTextInput('');
    await onSendText(message);
  };

  const renderStatusLabel = () => {
    if (status === 'connecting') {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FAF7F2]">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Connecting</span>
        </span>
      );
    }
    if (status === 'speaking') {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FAF7F2]">
          <Volume2 className="w-3.5 h-3.5" />
          <span>Charlie is speaking</span>
        </span>
      );
    }
    if (status === 'listening') {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FAF7F2]">
          {isMuted ? (
            <>
              <MicOff className="w-3.5 h-3.5 opacity-80" />
              <span>Muted · Type or unmute</span>
            </>
          ) : (
            <>
              <Mic className="w-3.5 h-3.5" />
              <span>Listening</span>
            </>
          )}
        </span>
      );
    }
    if (status === 'error') {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FFE4E1]">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Session interrupted</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FAF7F2]/90">
        <Mic className="w-3.5 h-3.5" />
        <span>Ready</span>
      </span>
    );
  };

  return (
    <section
      aria-label="Charlie Voice Assistant"
      className="flex flex-col justify-between h-full bg-[#F2ECE5] border border-[#DDD0C8] rounded-2xl overflow-hidden"
    >
      {/* Signature CV Cocoa-Taupe Arch Header Stage */}
      <div className="bg-[#82655A] text-[#FAF7F2] px-6 sm:px-8 pt-6 pb-7">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#FAF7F2]/20">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-xl font-semibold tracking-[0.14em] uppercase text-[#FAF7F2] leading-tight"
            >
              Charlie
            </h2>
            <p className="text-xs text-[#FAF7F2]/80 mt-0.5">
              Voice Assistant · EN / FR / 日本語 / 한국어
            </p>
          </div>
          <div className="shrink-0">{renderStatusLabel()}</div>
        </div>

        <div className="pt-6 pb-2">
          <AcousticOrb status={status} getAudioLevels={getAudioLevels} />
          {transcript.length === 0 && !errorMessage && (
            <p className="mt-4 text-center text-sm text-[#FAF7F2]/90 max-w-sm mx-auto leading-relaxed">
              Ask Charlie in English, French, Japanese, or Korean to explore Charlotte’s background in premium fashion, VIP relations, and marketing.
            </p>
          )}
        </div>
      </div>

      {/* Warm Cream Interactive Body */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-8 bg-[#F2ECE5]">
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#DDD0C8] text-xs text-[#8B2E2E] leading-relaxed"
          >
            {errorMessage}
          </div>
        )}

        {transcript.length > 0 && (
          <div className="mb-5 pb-4 border-b border-[#DDD0C8]">
            <div className="flex items-center justify-between mb-2">
              <span
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6E5850]"
              >
                Conversation
              </span>
              <button
                type="button"
                onClick={onClearTranscript}
                className="text-xs text-[#6E5850] hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear
              </button>
            </div>
            <div className="max-h-36 overflow-y-auto pr-1 space-y-2.5 text-sm leading-relaxed">
              {transcript.map((entry) => (
                <div key={entry.id} className="text-[#3E2B24]">
                  <span className="font-semibold text-xs text-[#82655A] mr-2">
                    {entry.speaker === 'charlie' ? 'Charlie' : 'You'}
                  </span>
                  <span>{entry.text}</span>
                </div>
              ))}
              <div ref={transcriptEndRef} />
            </div>
          </div>
        )}

        <div>
          <p
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6E5850] mb-2.5"
          >
            Suggested Prompts
          </p>
          <div className="grid grid-cols-2 gap-2">
            {CHARLIE_STARTERS.map((starter) => (
              <button
                key={starter.id}
                type="button"
                disabled={isConnecting}
                onClick={() => onSendText(starter.promptText)}
                className="text-left px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#DDD0C8] hover:border-[#82655A] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <span className="block text-xs font-semibold text-[#3E2B24] truncate">
                  {starter.languageLabel}
                </span>
                <span className="block text-xs text-[#6E5850] truncate mt-0.5">
                  {starter.promptLabel}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {!isActive && !isConnecting ? (
              <button
                type="button"
                onClick={() => onConnect()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#3E2B24] text-[#FAF7F2] text-sm font-medium hover:bg-[#543B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                <span>Start Voice Session</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onDisconnect}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#3E2B24] text-[#FAF7F2] text-sm font-medium hover:bg-[#543B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>End Session</span>
                </button>
                <button
                  type="button"
                  disabled={isConnecting}
                  onClick={onToggleMute}
                  aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#DDD0C8] text-[#3E2B24] text-sm font-medium hover:border-[#82655A] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  {isMuted ? (
                    <>
                      <MicOff className="w-4 h-4 text-[#6E5850]" />
                      <span>Unmute</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 text-[#82655A]" />
                      <span>Mute</span>
                    </>
                  )}
                </button>
              </>
            )}

            <form
              onSubmit={handleSubmit}
              className="flex-1 min-w-[180px] flex items-center gap-1.5"
            >
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Or type a question..."
                aria-label="Type a question for Charlie"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#DDD0C8] text-sm text-[#3E2B24] placeholder:text-[#9A877F] focus:outline-none focus:border-[#82655A]"
              />
              <button
                type="submit"
                disabled={!textInput.trim() || isConnecting}
                aria-label="Send message to Charlie"
                className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#DDD0C8] text-[#3E2B24] hover:border-[#82655A] transition-colors disabled:opacity-40 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
