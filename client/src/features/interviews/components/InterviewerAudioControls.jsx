import { useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  CheckCircle2,
} from 'lucide-react';
import { splitSentencesWithRanges } from '../../../hooks/useSpeechSynthesis.js';
import './InterviewerAudioControls.css';

/**
 * Subtle orange animated waveform displayed only while this interviewer card is actively speaking.
 */
const SpeakingWaveform = () => (
  <span
    aria-hidden="true"
    className="inline-flex items-end gap-[2px] h-3.5 px-1"
    data-testid="speaking-waveform"
  >
    <span className="eo-voice-wave-bar w-[2px] h-3 rounded-full bg-brand-500" />
    <span className="eo-voice-wave-bar eo-voice-wave-bar--2 w-[2px] h-3.5 rounded-full bg-brand-500" />
    <span className="eo-voice-wave-bar eo-voice-wave-bar--3 w-[2px] h-2.5 rounded-full bg-brand-500" />
    <span className="eo-voice-wave-bar eo-voice-wave-bar--4 w-[2px] h-3 rounded-full bg-brand-500" />
  </span>
);

/**
 * Renders the written prompt cleanly and highlights the currently spoken sentence
 * when browser speech boundary events are emitted.
 */
export const SentenceHighlightedText = ({
  text = '',
  active = false,
  activeCharIndex = -1,
  className = '',
}) => {
  const sentences = useMemo(() => splitSentencesWithRanges(text), [text]);

  if (!active || activeCharIndex < 0 || sentences.length <= 1) {
    return <p className={className}>{text}</p>;
  }

  return (
    <p className={className}>
      {sentences.map((seg, idx) => {
        const isCurrent =
          activeCharIndex >= seg.start && activeCharIndex < seg.end;
        return (
          <span
            key={idx}
            data-spoken-sentence={isCurrent ? 'true' : undefined}
            className={
              isCurrent
                ? 'bg-brand-500/15 dark:bg-brand-500/20 text-surface-100 rounded px-0.5 transition-colors'
                : undefined
            }
          >
            {seg.text}
          </span>
        );
      })}
    </p>
  );
};

/**
 * Compact per-message interviewer playback bar with Play, Pause/Resume,
 * Replay, Stop, playback status indicator, and lightweight waveform animation.
 */
export const InterviewerAudioControls = ({ messageId, text, speech }) => {
  if (!speech?.isSupported) {
    return (
      <span
        className="inline-flex items-center gap-1 text-[11px] font-mono text-surface-400"
        title="Speech synthesis is unavailable in this browser; text interview remains active."
      >
        <VolumeX className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>Voice unavailable</span>
      </span>
    );
  }

  const isTarget = speech.activeMessageId === messageId;
  const cardStatus = isTarget ? speech.status : 'idle';
  const isThisSpeaking = cardStatus === 'speaking';
  const isThisPaused = cardStatus === 'paused';
  const isThisCompleted = cardStatus === 'completed';

  const statusMeta = isThisSpeaking
    ? {
        label: 'Speaking',
        className:
          'bg-brand-500/12 border-brand-500/35 text-brand-700',
      }
    : isThisPaused
    ? {
        label: 'Paused',
        className:
          'bg-amber-500/12 border-amber-500/30 text-amber-800 dark:text-amber-300',
      }
    : isThisCompleted
    ? {
        label: 'Completed',
        className:
          'bg-compiler-500/10 border-compiler-500/25 badge-compiler',
      }
    : {
        label: 'Idle',
        className:
          'bg-card border-surface-700 text-surface-400',
      };

  const controlBtnClass =
    'inline-flex items-center gap-1 px-2 py-1 rounded-md border border-surface-700 bg-card hover:bg-elevated text-surface-200 hover:text-surface-100 text-[11px] font-mono font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50';

  return (
    <div
      className="flex flex-wrap items-center justify-end gap-1.5"
      data-testid={`audio-controls-${messageId}`}
      data-playback-status={cardStatus}
    >
      {/* Playback status pill + active waveform */}
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold uppercase tracking-wide ${statusMeta.className}`}
      >
        {isThisSpeaking ? (
          <SpeakingWaveform />
        ) : isThisCompleted ? (
          <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
        ) : isThisPaused ? (
          <Pause className="w-3 h-3 shrink-0" aria-hidden="true" />
        ) : (
          <Volume2 className="w-3 h-3 text-brand-500 shrink-0" aria-hidden="true" />
        )}
        <span>{statusMeta.label}</span>
      </span>

      {/* Primary Play / Pause / Resume control */}
      {isThisSpeaking ? (
        <button
          type="button"
          onClick={speech.pause}
          aria-label="Pause interviewer speech"
          title="Pause interviewer speech"
          className={controlBtnClass}
        >
          <Pause className="w-3 h-3 text-brand-500 shrink-0" />
          <span>Pause</span>
        </button>
      ) : isThisPaused ? (
        <button
          type="button"
          onClick={speech.resume}
          aria-label="Resume interviewer speech"
          title="Resume interviewer speech"
          className={controlBtnClass}
        >
          <Play className="w-3 h-3 text-brand-500 shrink-0" />
          <span>Resume</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => speech.play(text, messageId)}
          aria-label="Play interviewer question"
          title="Play interviewer question"
          className={controlBtnClass}
        >
          <Play className="w-3 h-3 text-brand-500 shrink-0" />
          <span>Play</span>
        </button>
      )}

      {/* Replay from start */}
      <button
        type="button"
        onClick={() => speech.replay(text, messageId)}
        aria-label="Replay interviewer question"
        title="Replay from beginning"
        className={controlBtnClass}
      >
        <RotateCcw className="w-3 h-3 shrink-0" />
        <span>Replay</span>
      </button>

      {/* Stop active/paused speech */}
      {(isThisSpeaking || isThisPaused) && (
        <button
          type="button"
          onClick={speech.stop}
          aria-label="Stop interviewer speech"
          title="Stop playback"
          className={controlBtnClass}
        >
          <Square className="w-2.5 h-2.5 text-rose-500 shrink-0" />
          <span>Stop</span>
        </button>
      )}

      {isTarget && speech.error && (
        <span className="text-[10px] font-mono text-rose-600 dark:text-rose-400">
          {speech.error}
        </span>
      )}
    </div>
  );
};

export default InterviewerAudioControls;

