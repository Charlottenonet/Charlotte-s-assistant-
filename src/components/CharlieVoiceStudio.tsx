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
import { CHARLIE_STARTERS, type AppLang } from '../data/charlotteProfile';
import type { CharlieStatus, TranscriptEntry } from '../hooks/useCharlieLive';
import { AcousticOrb } from './AcousticOrb';

interface CharlieVoiceStudioProps {
  lang: AppLang;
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
  lang,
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

  const ui =
    lang === 'fr'
      ? {
          subtitle: 'Assistante vocale · EN / FR / ES / 日本語 / 한국어',
          connecting: 'Connexion',
          speaking: 'Charlie parle',
          muted: 'Micro coupé · Écrivez ou réactivez',
          listening: "À l'écoute",
          error: 'Session interrompue',
          ready: 'Prêt',
          welcome:
            'Dites bonjour à Charlie en français, anglais, espagnol, japonais ou coréen — elle connaît parfaitement le parcours et les projets de Charlotte.',
          conversation: 'Conversation',
          clear: 'Effacer',
          you: 'Vous',
          tryAsking: 'Exemples de questions',
          startTalking: 'Parler à Charlie',
          endSession: 'Terminer',
          mute: 'Couper',
          unmute: 'Réactiver',
          placeholder: 'Ou écrivez une question...',
          sendAria: 'Envoyer un message à Charlie',
        }
      : {
          subtitle: 'Voice Assistant · EN / FR / ES / 日本語 / 한국어',
          connecting: 'Connecting',
          speaking: 'Charlie is speaking',
          muted: 'Muted · Type or unmute',
          listening: 'Listening',
          error: 'Session interrupted',
          ready: 'Ready',
          welcome:
            'Say hello to Charlie in English, French, Spanish, Japanese, or Korean—she knows Charlotte’s background, projects, and goals inside out.',
          conversation: 'Conversation',
          clear: 'Clear',
          you: 'You',
          tryAsking: 'Try asking Charlie',
          startTalking: 'Start Talking',
          endSession: 'End Session',
          mute: 'Mute',
          unmute: 'Unmute',
          placeholder: 'Or type a question...',
          sendAria: 'Send message to Charlie',
        };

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
          <span>{ui.connecting}</span>
        </span>
      );
    }
    if (status === 'speaking') {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FAF7F2]">
          <Volume2 className="w-3.5 h-3.5" />
          <span>{ui.speaking}</span>
        </span>
      );
    }
    if (status === 'listening') {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FAF7F2]">
          {isMuted ? (
            <>
              <MicOff className="w-3.5 h-3.5 opacity-80" />
              <span>{ui.muted}</span>
            </>
          ) : (
            <>
              <Mic className="w-3.5 h-3.5" />
              <span>{ui.listening}</span>
            </>
          )}
        </span>
      );
    }
    if (status === 'error') {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FFE4E1]">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{ui.error}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FAF7F2]/90">
        <Mic className="w-3.5 h-3.5" />
        <span>{ui.ready}</span>
      </span>
    );
  };

  return (
    <section
      aria-label="Charlie Voice Assistant"
      className="flex flex-col justify-between h-full bg-[#F2ECE5] border border-[#DDD0C8] rounded-2xl overflow-hidden"
    >
      {/* Signature CV Cocoa-Taupe Header Stage */}
      <div className="bg-[#82655A] text-[#FAF7F2] px-6 sm:px-8 pt-6 pb-7">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#FAF7F2]/20">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-xl font-semibold tracking-[0.14em] uppercase text-[#FAF7F2] leading-tight"
            >
              Charlie
            </h2>
            <p className="text-xs text-[#FAF7F2]/80 mt-0.5">{ui.subtitle}</p>
          </div>
          <div className="shrink-0">{renderStatusLabel()}</div>
        </div>

        <div className="pt-6 pb-2">
          <AcousticOrb status={status} getAudioLevels={getAudioLevels} />
          {transcript.length === 0 && !errorMessage && (
            <p className="mt-4 text-center text-sm text-[#FAF7F2]/95 max-w-sm mx-auto leading-relaxed">
              {ui.welcome}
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
                {ui.conversation}
              </span>
              <button
                type="button"
                onClick={onClearTranscript}
                className="text-xs text-[#6E5850] hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {ui.clear}
              </button>
            </div>
            <div className="max-h-36 overflow-y-auto pr-1 space-y-2.5 text-sm leading-relaxed">
              {transcript.map((entry) => (
                <div key={entry.id} className="text-[#3E2B24]">
                  <span className="font-semibold text-xs text-[#82655A] mr-2">
                    {entry.speaker === 'charlie' ? 'Charlie' : ui.you}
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
            {ui.tryAsking}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {CHARLIE_STARTERS.map((starter, idx) => (
              <button
                key={starter.id}
                type="button"
                disabled={isConnecting}
                onClick={() => onSendText(starter.promptText)}
                className={`text-left px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#DDD0C8] hover:border-[#82655A] transition-colors disabled:opacity-50 cursor-pointer ${
                  idx === CHARLIE_STARTERS.length - 1 &&
                  CHARLIE_STARTERS.length % 2 === 1
                    ? 'col-span-2'
                    : ''
                }`}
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
                <span>{ui.startTalking}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onDisconnect}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#3E2B24] text-[#FAF7F2] text-sm font-medium hover:bg-[#543B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>{ui.endSession}</span>
                </button>
                <button
                  type="button"
                  disabled={isConnecting}
                  onClick={onToggleMute}
                  aria-label={isMuted ? ui.unmute : ui.mute}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#DDD0C8] text-[#3E2B24] text-sm font-medium hover:border-[#82655A] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  {isMuted ? (
                    <>
                      <MicOff className="w-4 h-4 text-[#6E5850]" />
                      <span>{ui.unmute}</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 text-[#82655A]" />
                      <span>{ui.mute}</span>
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
                placeholder={ui.placeholder}
                aria-label={ui.placeholder}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#DDD0C8] text-sm text-[#3E2B24] placeholder:text-[#9A877F] focus:outline-none focus:border-[#82655A]"
              />
              <button
                type="submit"
                disabled={!textInput.trim() || isConnecting}
                aria-label={ui.sendAria}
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
