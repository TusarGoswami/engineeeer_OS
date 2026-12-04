import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../../../context/ThemeContext.jsx';
import { LandingPage } from '../LandingPage.jsx';
import { createBrainTopology } from '../components/neuralBrainGeometry.js';

function renderLandingPage() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/']}>
        <LandingPage />
      </MemoryRouter>
    </ThemeProvider>
  );
}

describe('LandingPage — Visual Depth, Infinite Showcase & Editorial Flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.classList.remove('dark');
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
  });

  it('renders hero workspace + identity composite, four focused scenes, and conversion CTAs', () => {
    const { container } = renderLandingPage();

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'landing-main');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Skip to main content/i })).toHaveAttribute(
      'href',
      '#landing-main'
    );

    // Scene 1: Hero typography paired with animated 3D Neural Brain Network (dashboard card removed)
    expect(
      screen.getByRole('heading', { name: /Your engineering journey/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId('neural-brain-network')).toBeInTheDocument();
    expect(container.querySelector('[data-preview-slot="dashboard"]')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore EngineerOS/i })).toHaveAttribute(
      'href',
      '#experience'
    );

    // Scene 2: Workflow shift
    expect(
      screen.getByRole('heading', { name: /Six tabs\. Scattered notes\./i })
    ).toBeInTheDocument();

    // Scene 3: Continuous product showcase without tabs
    const experienceSection = container.querySelector('#experience');
    expect(experienceSection).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Built for focus\./i })).toBeInTheDocument();

    // Scene 4: Conversion finale
    expect(screen.getByRole('heading', { name: /Enter your workspace\./i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Create Your Account/i })).toHaveAttribute(
      'href',
      '/signup'
    );

    expect(screen.getByRole('link', { name: /GitHub Repository/i })).toHaveAttribute(
      'href',
      'https://github.com/TusarGoswami/engineeeer_OS'
    );
  });

  it('replaces showcase tabs with a seamless dual-track continuous marquee for Coding, GATE & AI', () => {
    const { container } = renderLandingPage();

    const experienceSection = container.querySelector('#experience');
    expect(experienceSection.querySelectorAll('[role="tab"]')).toHaveLength(0);

    const track = screen.getByTestId('experience-marquee-track');
    expect(track.querySelectorAll('.eos-marquee-group')).toHaveLength(2);
    expect(track.querySelector('.eos-marquee-clone')).toHaveAttribute('aria-hidden', 'true');

    // Verify primary + cloned sets contain Coding, GATE, and AI without duplicating hero dashboard
    expect(track.querySelectorAll('[data-preview-slot="coding"]')).toHaveLength(2);
    expect(track.querySelectorAll('[data-preview-slot="gate"]')).toHaveLength(2);
    expect(track.querySelectorAll('[data-preview-slot="ai"]')).toHaveLength(2);
    expect(track.querySelectorAll('[data-preview-slot="dashboard"]')).toHaveLength(0);

    // Check full-viewport scroll snap structure across the four screens
    expect(container.querySelectorAll('.eos-screen-band')).toHaveLength(3);
    expect(container.querySelectorAll('.eos-screen-band-closing')).toHaveLength(1);
    expect(document.documentElement.classList.contains('eos-snap-root')).toBe(true);
  });

  it('removes root scroll-snap class cleanly when LandingPage unmounts', () => {
    const { unmount } = renderLandingPage();
    expect(document.documentElement.classList.contains('eos-snap-root')).toBe(true);
    unmount();
    expect(document.documentElement.classList.contains('eos-snap-root')).toBe(false);
  });

  it('pauses continuous showcase motion when browser tab becomes hidden and on touch interaction', () => {
    renderLandingPage();

    const viewport = screen.getByLabelText(/Continuous EngineerOS product showcase/i);
    expect(viewport).not.toHaveAttribute('data-paused', 'true');

    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    fireEvent(document, new Event('visibilitychange'));
    expect(viewport).toHaveAttribute('data-paused', 'true');

    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    fireEvent(document, new Event('visibilitychange'));
    expect(viewport).not.toHaveAttribute('data-paused', 'true');

    fireEvent.touchStart(viewport);
    expect(viewport).toHaveAttribute('data-paused', 'true');
  });

  it('switches cleanly between Light and Dark themes from minimal navbar and syncs NeuralBrainCanvas dataset', () => {
    renderLandingPage();

    const brainCanvas = screen
      .getByTestId('neural-brain-network')
      .querySelector('canvas');
    expect(brainCanvas).toHaveAttribute('data-theme-mode', 'light');

    const themeButton = screen.getByRole('button', { name: /Switch to (dark|light) theme/i });
    fireEvent.click(themeButton);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(brainCanvas).toHaveAttribute('data-theme-mode', 'dark');
  });

  it('constructs a bilateral 3D brain topology with cortex lobes, cerebellum, callosum bridges, and signals', () => {
    const { nodes, edges, signals, particles } = createBrainTopology();

    const leftCortex = nodes.filter((n) => n.region === 'cortex' && n.hemisphere === -1);
    const rightCortex = nodes.filter((n) => n.region === 'cortex' && n.hemisphere === 1);
    const cerebellum = nodes.filter((n) => n.region === 'cerebellum');
    const commissures = edges.filter((e) => e.kind === 'commissure');

    expect(leftCortex.length).toBeGreaterThan(50);
    expect(rightCortex.length).toBeGreaterThan(50);
    expect(cerebellum.length).toBeGreaterThan(20);
    expect(commissures.length).toBeGreaterThan(5);
    expect(signals.length).toBeGreaterThan(15);
    expect(particles.length).toBeGreaterThan(25);
  });

  it('degrades gracefully when IntersectionObserver is unavailable', () => {
    const OriginalObserver = globalThis.IntersectionObserver;
    globalThis.IntersectionObserver = undefined;

    try {
      renderLandingPage();
      expect(
        screen.getByRole('heading', { name: /Your engineering journey/i })
      ).toBeInTheDocument();
    } finally {
      globalThis.IntersectionObserver = OriginalObserver;
    }
  });
});
