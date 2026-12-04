import { useEffect } from 'react';
import dogIdleUrl from '../../../assets/interviews/interview-dog-idle.webp';
import dogSpeakingUrl from '../../../assets/interviews/interview-dog-speaking.webp';

let hasPreloaded = false;

function preloadDogFrames() {
  if (hasPreloaded || typeof window === 'undefined' || typeof window.Image !== 'function') {
    return;
  }
  hasPreloaded = true;
  [dogIdleUrl, dogSpeakingUrl].forEach((src) => {
    const img = new window.Image();
    img.src = src;
  });
}

/**
 * Lightweight AI Interviewer avatar driven directly by live TTS speaking state.
 * Displays the calm resting frame when idle/paused/stopped, and plays the
 * attached animated dog sequence exclusively while `isSpeaking` is true.
 */
export const InterviewDogPlayer = ({ isSpeaking = false, className = '' }) => {
  useEffect(() => {
    preloadDogFrames();
  }, []);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const isPlaying = Boolean(isSpeaking) && !prefersReducedMotion;

  return (
    <div
      data-testid="interview-dog-player"
      data-playing={String(isPlaying)}
      role="img"
      aria-label={isPlaying ? 'AI Interviewer speaking' : 'AI Interviewer ready'}
      className={`relative flex items-end justify-center w-full h-full select-none overflow-hidden ${className}`}
    >
      <img
        key={isPlaying ? 'speaking' : 'idle'}
        src={isPlaying ? dogSpeakingUrl : dogIdleUrl}
        alt=""
        draggable={false}
        data-testid="interview-dog-gif"
        className="w-full h-full object-contain object-bottom pointer-events-none select-none drop-shadow-[0_10px_18px_rgba(15,23,42,0.16)] dark:drop-shadow-[0_12px_24px_rgba(0,0,0,0.58)]"
      />
    </div>
  );
};

export default InterviewDogPlayer;

