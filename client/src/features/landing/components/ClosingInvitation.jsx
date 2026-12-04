import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BlueprintBackdrop } from './BlueprintBackdrop';

export const ClosingInvitation = () => {
  return (
    <section
      aria-labelledby="closing-heading"
      className="eos-screen-band-closing relative bg-card border-t border-surface-700 flex flex-col justify-center py-14 sm:py-16 overflow-hidden"
    >
      <BlueprintBackdrop variant="closing" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2
          id="closing-heading"
          className="eos-serif text-[3rem] sm:text-[4.5rem] lg:text-[5.5rem] leading-[0.94] tracking-[-0.025em] text-surface-100"
        >
          Enter your{' '}
          <span className="italic text-brand-700 dark:text-brand-400">workspace.</span>
        </h2>

        <p className="mt-5 text-base sm:text-lg text-surface-300 leading-relaxed max-w-xl mx-auto">
          Everything you need for four years of computer science — waiting on the other side.
        </p>

        <div className="mt-8 flex flex-col items-center gap-4">
          <Link
            to="/signup"
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-8 py-3 rounded-lg bg-brand-cta hover:bg-brand-800 text-white text-sm sm:text-base font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <span>Create Your Account</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <Link
            to="/login"
            className="text-sm text-surface-300 hover:text-surface-100 underline underline-offset-4 decoration-surface-600 hover:decoration-surface-300 transition-colors"
          >
            Already registered? Log in
          </Link>
        </div>
      </div>
    </section>
  );
};
