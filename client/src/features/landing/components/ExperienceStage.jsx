import { useEffect, useRef, useState } from 'react';
import { EXPERIENCE_SCENES, QUIET_CAPABILITY_CUES } from '../data/landingContent';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { BlueprintBackdrop } from './BlueprintBackdrop';
import { ProductStageFrame } from './ProductStageFrame';

function ShowcaseSlide({ scene }) {
  return (
    <figure className="w-[78vw] sm:w-[400px] md:w-[440px] lg:w-[480px] xl:w-[520px] shrink-0 flex flex-col gap-2">
      <ProductStageFrame
        mode={scene.id}
        route={scene.route}
        compact
        className="flex-1 flex flex-col"
      />

      <figcaption className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 px-1">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[10px] font-semibold text-brand-700 dark:text-brand-400">
            {scene.index}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-surface-100">{scene.label}</span>
        </div>
        <span className="text-[11px] text-surface-300 truncate">{scene.caption}</span>
      </figcaption>
    </figure>
  );
}

export const ExperienceStage = () => {
  const { ref: sectionRef, isVisible } = useRevealOnScroll({ threshold: 0.12 });
  const [isDocumentHidden, setIsDocumentHidden] = useState(() =>
    typeof document !== 'undefined' ? Boolean(document.hidden) : false
  );
  const [isTouchInteracting, setIsTouchInteracting] = useState(false);
  const touchResumeTimerRef = useRef(null);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    const handleVisibilityChange = () => {
      setIsDocumentHidden(Boolean(document.hidden));
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (touchResumeTimerRef.current) {
        clearTimeout(touchResumeTimerRef.current);
      }
    };
  }, []);

  const handleTouchStart = () => {
    if (touchResumeTimerRef.current) {
      clearTimeout(touchResumeTimerRef.current);
      touchResumeTimerRef.current = null;
    }
    setIsTouchInteracting(true);
  };

  const handleTouchEnd = () => {
    if (touchResumeTimerRef.current) {
      clearTimeout(touchResumeTimerRef.current);
    }
    touchResumeTimerRef.current = setTimeout(() => {
      setIsTouchInteracting(false);
    }, 1800);
  };

  const isPaused = isDocumentHidden || isTouchInteracting;

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="eos-screen-band relative bg-canvas flex flex-col justify-center py-8 sm:py-10 lg:py-10 overflow-hidden"
    >
      <BlueprintBackdrop variant="experience" />

      <div
        ref={sectionRef}
        data-visible={isVisible}
        className="eos-reveal-item relative z-10 space-y-6 sm:space-y-8"
      >
        {/* Editorial Heading Header */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7">
            <h2
              id="experience-heading"
              className="eos-serif text-[2.4rem] sm:text-[3.4rem] lg:text-[3.85rem] xl:text-[4.25rem] leading-[0.98] tracking-[-0.02em] text-surface-100"
            >
              Built for focus.
              <br />
              <span className="italic text-brand-700 dark:text-brand-400">Not noise.</span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <p className="font-mono text-[11px] sm:text-xs text-surface-400">
              {QUIET_CAPABILITY_CUES.join(' · ')}
            </p>
          </div>
        </div>

        {/* Continuous Right-to-Left Infinite Showcase Reel */}
        <div
          aria-label="Continuous EngineerOS product showcase"
          data-paused={isPaused ? 'true' : undefined}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className="eos-marquee-viewport w-full overflow-x-auto md:overflow-x-hidden overscroll-x-contain py-2"
        >
          <div className="eos-marquee-track" data-testid="experience-marquee-track">
            <div className="eos-marquee-group flex shrink-0 items-stretch gap-6 pr-6 sm:gap-8 sm:pr-8">
              {EXPERIENCE_SCENES.map((scene) => (
                <ShowcaseSlide key={`primary-${scene.id}`} scene={scene} />
              ))}
            </div>

            <div
              aria-hidden="true"
              className="eos-marquee-clone eos-marquee-group flex shrink-0 items-stretch gap-6 pr-6 sm:gap-8 sm:pr-8"
            >
              {EXPERIENCE_SCENES.map((scene) => (
                <ShowcaseSlide key={`loop-${scene.id}`} scene={scene} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
