import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from '../../../components/BrandLogo.jsx';
import { ThemeToggle } from '../../../components/ThemeToggle.jsx';

/**
 * Minimal editorial navigation bar: identity, theme toggle, Log In, and Sign Up.
 */
export const LandingNavbar = () => {
  return (
    <header className="sticky top-0 z-40 border-b border-surface-700/80 bg-canvas/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        <BrandLogo to="/" size="sm" />

        <div className="flex items-center gap-1.5 sm:gap-3">
          <ThemeToggle size="sm" />

          <Link
            to="/login"
            className="inline-flex items-center justify-center min-h-[44px] px-2.5 sm:px-3 text-xs sm:text-sm font-medium text-surface-200 hover:text-surface-100 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
          >
            Log In
          </Link>

          <Link
            to="/signup"
            className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[42px] px-3 sm:px-4 text-xs sm:text-sm font-semibold rounded-lg bg-brand-cta hover:bg-brand-800 text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
};

export default LandingNavbar;
