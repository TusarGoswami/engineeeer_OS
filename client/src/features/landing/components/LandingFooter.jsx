import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { BrandLogo } from '../../../components/BrandLogo';
import { GITHUB_REPO_URL } from '../data/landingContent';

export const LandingFooter = () => {
  return (
    <footer className="bg-canvas border-t border-surface-700 py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs text-surface-400">
          <BrandLogo asLink={false} size="sm" />
          <span aria-hidden="true">·</span>
          <span>© 2026 EngineerOS</span>
        </div>

        <nav aria-label="Footer links" className="flex flex-wrap items-center gap-5 text-xs sm:text-sm">
          <Link
            to="/login"
            className="text-surface-300 hover:text-surface-100 transition-colors"
          >
            Log In
          </Link>
          <Link
            to="/signup"
            className="text-surface-300 hover:text-surface-100 transition-colors"
          >
            Sign Up
          </Link>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-surface-200 hover:text-brand-700 dark:hover:text-brand-400 transition-colors"
          >
            <span>GitHub Repository</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </footer>
  );
};
