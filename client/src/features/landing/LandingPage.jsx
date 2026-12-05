import { useEffect } from 'react';
import './landing.css';
import { LandingNavbar } from './components/LandingNavbar';
import { CinematicHero } from './components/CinematicHero';
import { WorkflowShiftSection } from './components/WorkflowShiftSection';
import { ExperienceStage } from './components/ExperienceStage';
import { ClosingInvitation } from './components/ClosingInvitation';
import { LandingFooter } from './components/LandingFooter';

const LANDING_TITLE = 'EngineerOS — Your Engineering Journey. One Workspace.';
const LANDING_DESCRIPTION =
  'Academics, algorithmic coding, GATE CS simulation, AI guidance, and spoken mock interviews unified in one focused student workspace.';

/**
 * Public four-scene editorial landing page orchestrating EngineerOS identity & signup flow.
 * Lazy-loaded at `/` via `router.jsx` with zero heavy dashboard or editor bundle imports.
 */
export function LandingPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = LANDING_TITLE;
    document.documentElement.classList.add('eos-snap-root');

    const metaDesc = document.querySelector('meta[name="description"]');
    const previousDesc = metaDesc?.getAttribute('content') || '';
    if (metaDesc) {
      metaDesc.setAttribute('content', LANDING_DESCRIPTION);
    }

    return () => {
      document.documentElement.classList.remove('eos-snap-root');
      document.title = previousTitle;
      if (metaDesc && previousDesc) {
        metaDesc.setAttribute('content', previousDesc);
      }
    };
  }, []);

  return (
    <div
      id="top"
      className="eos-landing-root min-h-screen flex flex-col bg-canvas text-surface-100"
    >
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-brand-cta focus:text-white focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <LandingNavbar />

      <main id="landing-main" className="flex-1">
        <CinematicHero />
        <WorkflowShiftSection />
        <ExperienceStage />
        <ClosingInvitation />
      </main>

      <LandingFooter />
    </div>
  );
}

export default LandingPage;
