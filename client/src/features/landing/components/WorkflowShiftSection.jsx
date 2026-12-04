import { SCATTERED_TOOLS } from '../data/landingContent';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { BlueprintBackdrop } from './BlueprintBackdrop';

export const WorkflowShiftSection = () => {
  const { ref: sectionRef, isVisible } = useRevealOnScroll({ threshold: 0.2 });

  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="eos-screen-band relative bg-card border-y border-surface-700 flex flex-col justify-center py-12 sm:py-16 lg:py-14 overflow-hidden"
    >
      <BlueprintBackdrop variant="shift" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        <div className="max-w-4xl">
          <h2
            id="story-heading"
            className="eos-serif text-[2.4rem] sm:text-[3.5rem] lg:text-[4.4rem] leading-[0.98] tracking-[-0.02em] text-surface-100"
          >
            Six tabs. Scattered notes.
            <br />
            <span className="italic text-brand-700 dark:text-brand-400">Zero momentum.</span>
          </h2>
        </div>

        {/* Visual Convergence Architecture */}
        <div
          ref={sectionRef}
          data-visible={isVisible}
          className="eos-reveal-item grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-4 items-center"
        >
          {/* Fragmented Inputs */}
          <ul
            aria-label="Disconnected student tools"
            className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-2.5"
          >
            {SCATTERED_TOOLS.map((tool) => (
              <li
                key={tool.label}
                className="flex items-center justify-between gap-3 rounded-lg border border-surface-700/80 bg-canvas/85 px-3.5 py-2.5 text-xs sm:text-sm text-surface-400"
              >
                <span className="line-through decoration-surface-500/70 truncate">
                  {tool.label}
                </span>
                <span className="font-mono text-[10px] text-surface-500 shrink-0">{tool.tag}</span>
              </li>
            ))}
          </ul>

          {/* Traveling Convergence Hairline + Nodes */}
          <div className="md:col-span-3 flex items-center gap-2 py-2 md:py-0" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-surface-500 shrink-0" />
            <div
              data-visible={isVisible}
              className="eos-convergence-rule h-[2px] flex-1 bg-gradient-to-r from-surface-500 via-brand-500 to-brand-700"
            />
            <span className="w-2.5 h-2.5 rounded-full bg-brand-500 shrink-0" />
          </div>

          {/* Unified Destination Node */}
          <div className="md:col-span-4 rounded-xl border border-brand-500/45 bg-canvas p-5 sm:p-6 shadow-sm">
            <div className="eos-serif text-3xl sm:text-4xl text-surface-100">
              One <span className="italic text-brand-700 dark:text-brand-400">EngineerOS</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-surface-300">
              When syllabus tracking, DSA code runs, exam testing, and interview rehearsal share one
              timeline, your progress compounds automatically.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
