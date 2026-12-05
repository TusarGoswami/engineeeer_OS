import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../../../app/queryClient.js';
import { AuthProvider, useAuth } from '../AuthContext.jsx';
import DashboardPage from '../../dashboard/DashboardPage.jsx';
import ToastProvider from '../../../components/Toast.jsx';
import { authService } from '../../../services/auth.service.js';
import { dashboardService } from '../../../services/dashboard.service.js';
import profileService from '../../../services/profile.service.js';

vi.mock('lottie-web/build/player/esm/lottie_light.min.js', () => ({
  default: {
    loadAnimation: vi.fn(() => ({
      destroy: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  },
}));

vi.mock('../../../services/auth.service.js', () => ({
  authService: {
    refresh: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    googleOAuth: vi.fn(),
    githubOAuth: vi.fn(),
  },
}));

vi.mock('../../../services/dashboard.service.js', () => ({
  dashboardService: {
    getSummary: vi.fn(),
    getTodayTasks: vi.fn(),
    updateTask: vi.fn(),
    getHeatmap: vi.fn(),
  },
}));

vi.mock('../../../services/profile.service.js', () => ({
  default: {
    getOwnerProfile: vi.fn(),
    getMyBadges: vi.fn(),
    getHeatmap: vi.fn(),
  },
}));

function buildMockProfile({ id, name, username }) {
  return {
    identity: {
      id,
      name,
      username,
      headline: `${name} Engineer`,
      university: 'MIT',
      branch: 'Computer Science and Engineering',
      semester: 6,
      graduationYear: 2026,
    },
    stats: {
      coding: { solved: 10, easy: 5, medium: 4, hard: 1, accuracy: 80 },
      gate: { testsTaken: 2, bestScore: 70, accuracy: 75 },
      academic: { subjectsEnrolled: 4, syllabusProgress: 50 },
      interviews: { completed: 1, averageScore: 80 },
      streaks: { current: 3, longest: 7 },
    },
    topSkills: ['Algorithms'],
    badges: [],
    recentActivity: [],
    profileSettings: {
      theme: 'terminal',
      visibility: 'public',
      sections: {
        showHeatmap: true,
        showGate: true,
        showInterviews: true,
        showUniversity: true,
        showPhoto: true,
        showSkills: true,
        showBadges: true,
      },
    },
  };
}

function buildMockSummary({ id, name, username }) {
  return {
    user: { id, name, username, university: 'MIT', branch: 'CSE', semester: 6 },
    stats: {
      coding: { solvedCount: 10, easyCount: 5, mediumCount: 4, hardCount: 1, accuracyRate: 80 },
      gate: { testsAttempted: 2, averageScore: 70, weakTopics: [] },
      academics: { percentComplete: 50, completedTopics: 5, totalTopics: 10 },
      interviews: { sessionsCompleted: 1, averageReadinessScore: 80 },
      overallStreak: 3,
    },
  };
}

let latestAuth = null;
function AuthHarness() {
  latestAuth = useAuth();
  return latestAuth.user ? <DashboardPage /> : <div data-testid="logged-out">Logged out</div>;
}

describe('AuthContext Query Cache Isolation & User Switching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
    latestAuth = null;
    authService.refresh.mockRejectedValue(new Error('No session'));
    authService.logout.mockResolvedValue({});
    dashboardService.getTodayTasks.mockResolvedValue({
      date: '2026-12-05',
      total: 0,
      completed: 0,
      percent: 0,
      tasks: [],
    });
    dashboardService.getHeatmap.mockResolvedValue([]);
  });

  it('clears previous user cache on logout + register/login so Dashboard never displays stale user identity', async () => {
    const tekUser = { id: 'user-tek', name: 'Tek Sharma', username: 'tek' };
    const gudduUser = { id: 'user-guddu', name: 'Guddu Kumar', username: 'guddu' };

    authService.login.mockResolvedValueOnce({ user: tekUser, accessToken: 'tok-tek' });
    profileService.getOwnerProfile.mockResolvedValueOnce(
      buildMockProfile({ id: 'user-tek', name: 'Tek Sharma', username: 'tek' })
    );
    dashboardService.getSummary.mockResolvedValueOnce(
      buildMockSummary({ id: 'user-tek', name: 'Tek Sharma', username: 'tek' })
    );

    render(
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <MemoryRouter>
            <AuthProvider>
              <AuthHarness />
            </AuthProvider>
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('logged-out')).toBeInTheDocument();
    });

    // 1. Login as Tek
    await act(async () => {
      await latestAuth.login({ email: 'tek@engineeros.dev', password: 'Password123' });
    });

    expect(await screen.findByText(/Welcome back, Tek/i)).toBeInTheDocument();
    expect(screen.getByText('/u/tek')).toBeInTheDocument();
    expect(queryClient.getQueryData(['owner-profile', 'user-tek'])).toBeDefined();

    // 2. Logout Tek
    await act(async () => {
      await latestAuth.logout();
    });

    expect(screen.getByTestId('logged-out')).toBeInTheDocument();
    expect(queryClient.getQueryData(['owner-profile', 'user-tek'])).toBeUndefined();
    expect(queryClient.getQueryData(['dashboard-summary', 'user-tek'])).toBeUndefined();

    // 3. Register as Guddu within staleTime window
    authService.register.mockResolvedValueOnce({ user: gudduUser, accessToken: 'tok-guddu' });
    profileService.getOwnerProfile.mockResolvedValueOnce(
      buildMockProfile({ id: 'user-guddu', name: 'Guddu Kumar', username: 'guddu' })
    );
    dashboardService.getSummary.mockResolvedValueOnce(
      buildMockSummary({ id: 'user-guddu', name: 'Guddu Kumar', username: 'guddu' })
    );

    await act(async () => {
      await latestAuth.register({
        name: 'Guddu Kumar',
        email: 'guddu@engineeros.dev',
        password: 'Password123',
      });
    });

    expect(await screen.findByText(/Welcome back, Guddu/i)).toBeInTheDocument();
    expect(screen.getByText('/u/guddu')).toBeInTheDocument();
    expect(screen.queryByText(/Welcome back, Tek/i)).not.toBeInTheDocument();
    expect(screen.queryByText('/u/tek')).not.toBeInTheDocument();
  });

  it('calls queryClient.clear() on direct account switch via login, googleOAuth, and githubOAuth', async () => {
    const clearSpy = vi.spyOn(queryClient, 'clear');

    function MinimalAuthHarness() {
      latestAuth = useAuth();
      return (
        <div data-testid="auth-user">{latestAuth.user ? latestAuth.user.name : 'logged-out'}</div>
      );
    }

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MinimalAuthHarness />
        </AuthProvider>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-user')).toHaveTextContent('logged-out');
    });
    clearSpy.mockClear();

    authService.login.mockResolvedValueOnce({ user: { id: 'u1', name: 'User One' } });
    await act(async () => {
      await latestAuth.login({ email: 'u1@test.dev', password: 'Password123' });
    });
    expect(clearSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('auth-user')).toHaveTextContent('User One');

    authService.googleOAuth.mockResolvedValueOnce({ user: { id: 'u2', name: 'User Two' } });
    await act(async () => {
      await latestAuth.loginWithGoogle('demo_google_code', 'http://localhost/auth/callback');
    });
    expect(clearSpy).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('auth-user')).toHaveTextContent('User Two');

    authService.githubOAuth.mockResolvedValueOnce({ user: { id: 'u3', name: 'User Three' } });
    await act(async () => {
      await latestAuth.loginWithGitHub('demo_github_code', 'http://localhost/auth/callback');
    });
    expect(clearSpy).toHaveBeenCalledTimes(3);
    expect(screen.getByTestId('auth-user')).toHaveTextContent('User Three');

    clearSpy.mockRestore();
  });

  it('ignores stale restoreSession() resolution when login or logout happened while refresh was in flight', async () => {
    let resolveStaleRefresh;
    authService.refresh.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveStaleRefresh = resolve;
        })
    );

    function MinimalAuthHarness() {
      latestAuth = useAuth();
      return (
        <div>
          <span data-testid="auth-user">
            {latestAuth.user ? latestAuth.user.name : 'logged-out'}
          </span>
          <span data-testid="auth-loading">{String(latestAuth.isLoading)}</span>
        </div>
      );
    }

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MinimalAuthHarness />
        </AuthProvider>
      </QueryClientProvider>
    );

    // Initial restoreSession is still pending
    expect(screen.getByTestId('auth-loading')).toHaveTextContent('true');

    // User logs in as Guddu before initial refresh resolves
    authService.login.mockResolvedValueOnce({
      user: { id: 'user-guddu', name: 'Guddu Kumar', username: 'guddu' },
      accessToken: 'tok-guddu',
    });

    await act(async () => {
      await latestAuth.login({ email: 'guddu@engineeros.dev', password: 'Password123' });
    });

    expect(screen.getByTestId('auth-user')).toHaveTextContent('Guddu Kumar');
    expect(screen.getByTestId('auth-loading')).toHaveTextContent('false');

    // Now stale initial refresh resolves with old user Tek
    await act(async () => {
      resolveStaleRefresh({
        user: { id: 'user-tek', name: 'Tek Sharma', username: 'tek' },
        accessToken: 'tok-tek',
      });
    });

    // User must remain Guddu and NOT revert to Tek
    expect(screen.getByTestId('auth-user')).toHaveTextContent('Guddu Kumar');
  });
});
