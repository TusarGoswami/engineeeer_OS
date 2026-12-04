import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useScrollParallax } from '../hooks/useScrollParallax';
import { BlueprintBackdrop } from './BlueprintBackdrop';
import { NeuralBrainCanvas } from './NeuralBrainCanvas';

export const CinematicHero = () => {
  const brainParallaxRef = useScrollParallax(1024);

  return (
    <section
      aria-labelledby="hero-heading"
      className="eos-screen-band relative bg-canvas flex flex-col justify-center py-8 sm:py-10 lg:py-8 overflow-hidden"
    >
      <BlueprintBackdrop variant="hero" />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Editorial Opening (5/12) */}
          <div className="lg:col-span-5 space-y-5">
            <h1
              id="hero-heading"
              className="eos-serif text-[2.65rem] sm:text-[3.5rem] lg:text-[3.75rem] xl:text-[4.35rem] leading-[0.95] tracking-[-0.02em] text-surface-100"
            >
              <span className="overflow-hidden block">
                <span className="eos-hero-line eos-hero-line-delay-1">
                  Your engineering journey.
                </span>
              </span>
              <span className="overflow-hidden block mt-1">
                <span className="eos-hero-line eos-hero-line-delay-2 italic text-brand-700 dark:text-brand-400">
                  One workspace.
                </span>
              </span>
            </h1>

            <p className="eos-hero-copy text-sm sm:text-base lg:text-[16px] leading-relaxed text-surface-300 max-w-md">
              Academics, algorithmic coding, GATE simulation, and spoken interviews — composed into
              a single focused engineering system.
            </p>

            <div className="eos-hero-actions flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-brand-cta hover:bg-brand-800 text-white text-sm font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <a
                href="#experience"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-medium text-surface-200 hover:text-brand-700 dark:hover:text-brand-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
              >
                <span>Explore EngineerOS</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Animated 3D Neural Brain Focal Visual (7/12) with Breathing Room */}
          <div className="lg:col-span-7 eos-hero-stage relative min-w-0 flex items-center justify-center">
            <div
              ref={brainParallaxRef}
              className="eos-parallax-layer w-full max-w-[660px] h-[270px] sm:h-[340px] md:h-[400px] lg:h-[490px] xl:h-[540px]"
            >
              <NeuralBrainCanvas />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
