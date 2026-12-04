import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import axios from 'axios';
import {
  api,
  getAccessToken,
  setAccessToken,
  refreshSession,
  AUTH_SESSION_EXPIRED_EVENT,
} from '../api.js';
import { AuthProvider } from '../../features/auth/AuthContext.jsx';
import { ProtectedRoute } from '../../components/ProtectedRoute.jsx';
import { ErrorBoundary } from '../../components/ErrorBoundary.jsx';
import { RouteFallback } from '../../components/RouteFallback.jsx';
import { CodingCataloguePage } from '../../features/coding/CodingCataloguePage.jsx';
import { codingService } from '../coding.service.js';
import { notificationService } from '../notification.service.js';
import { ThemeProvider } from '../../context/ThemeContext.jsx';
import ToastProvider from '../../components/Toast.jsx';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';

describe('Phase 3 Frontend Reliability, Auth Session & Recovery Tests', () => {
  const originalAdapter = api.defaults.adapter;

  beforeEach(() => {
    vi.restoreAllMocks();
    setAccessToken(null);
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    setAccessToken(null);
    vi.restoreAllMocks();
  });

  it('coalesces concurrent 401 refreshes into one /auth/refresh call and replays queued requests', async () => {
    setAccessToken('expired-token');

    let protectedCalls = 0;
    api.defaults.adapter = async (config) => {
      if (config.headers.Authorization === 'Bearer expired-token') {
        protectedCalls += 1;
        const err = new Error('Unauthorized');
        err.config = config;
        err.response = { status: 401, data: { error: { message: 'Token expired' } } };
        throw err;
      }

      return {
        data: { data: { url: config.url, tokenUsed: config.headers.Authorization } },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const axiosPostSpy = vi.spyOn(axios, 'post').mockResolvedValueOnce({
      data: { data: { accessToken: 'fresh-token-123' } },
    });

    const [res1, res2] = await Promise.all([
      api.get('/users/me'),
      api.get('/dashboard/summary'),
    ]);

    expect(protectedCalls).toBe(2);
    expect(axiosPostSpy).toHaveBeenCalledTimes(1);
    expect(axiosPostSpy).toHaveBeenCalledWith(
      `${api.defaults.baseURL}/auth/refresh`,
      {},
      { withCredentials: true }
    );
    expect(getAccessToken()).toBe('fresh-token-123');
    expect(res1.data.data.tokenUsed).toBe('Bearer fresh-token-123');
    expect(res2.data.data.tokenUsed).toBe('Bearer fresh-token-123');
  });

  it('clears AuthContext user and redirects ProtectedRoute to /login when mid-session refresh fails', async () => {
    // Initial boot session restore succeeds cleanly
    vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: {
        data: {
          accessToken: 'initial-token',
          user: { _id: 'u1', name: 'Alex', role: 'student' },
        },
      },
    });

    const expiredListener = vi.fn();
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, expiredListener);

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Redirected Login Screen</div>} />
            <Route
              path="/protected"
              element={
                <ProtectedRoute>
                  <div>Authenticated Workspace Content</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Authenticated Workspace Content')).toBeInTheDocument();

    // Simulate refresh endpoint failure mid-session
    vi.spyOn(axios, 'post').mockRejectedValueOnce(new Error('Refresh cookie revoked'));

    await expect(refreshSession()).rejects.toThrow('Refresh cookie revoked');

    expect(expiredListener).toHaveBeenCalledTimes(1);
    expect(getAccessToken()).toBeNull();
    expect(await screen.findByText('Redirected Login Screen')).toBeInTheDocument();

    window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, expiredListener);
  });

  it('enforces RBAC allowedRoles in ProtectedRoute cleanly across roles', async () => {
    // Student blocked from admin route
    vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: {
        data: {
          accessToken: 'tok-student',
          user: { _id: 'u-stu', name: 'Student', role: 'student' },
        },
      },
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <Routes>
            <Route path="/dashboard" element={<div>Student Fallback Dashboard</div>} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['contentAdmin', 'platformAdmin']}>
                  <div>Restricted Admin Panel</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Student Fallback Dashboard')).toBeInTheDocument();
    expect(screen.queryByText('Restricted Admin Panel')).not.toBeInTheDocument();
    unmount();

    // platformAdmin allowed through
    vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: {
        data: {
          accessToken: 'tok-admin',
          user: { _id: 'u-adm', name: 'Admin', role: 'platformAdmin' },
        },
      },
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <Routes>
            <Route path="/dashboard" element={<div>Student Fallback Dashboard</div>} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['contentAdmin', 'platformAdmin']}>
                  <div>Restricted Admin Panel</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Restricted Admin Panel')).toBeInTheDocument();
  });

  it('catches runtime render failures in ErrorBoundary and recovers cleanly on reset', () => {
    const consoleErrSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;

    const UnstableWidget = () => {
      if (shouldThrow) {
        throw new Error('Lazy module chunk failed to parse');
      }
      return <div>Recovered Workspace Widget</div>;
    };

    render(
      <ErrorBoundary
        onReset={() => {
          shouldThrow = false;
        }}
      >
        <UnstableWidget />
      </ErrorBoundary>
    );

    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(screen.getByText(/Lazy module chunk failed to parse/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reload Workspace/i }));
    expect(screen.getByText('Recovered Workspace Widget')).toBeInTheDocument();

    consoleErrSpy.mockRestore();
  });

  it('renders accessible RouteFallback in inline and fullScreen variants', () => {
    const { rerender } = render(<RouteFallback />);
    expect(screen.getByRole('status', { name: /Loading workspace view/i })).toBeInTheDocument();

    rerender(<RouteFallback fullScreen label="Loading exam session" />);
    expect(screen.getByRole('status', { name: /Loading exam session/i })).toBeInTheDocument();
  });

  it('handles CodingCataloguePage API failures with retry recovery and empty dataset cleanly', async () => {
    const getProblemsSpy = vi
      .spyOn(codingService, 'getProblems')
      .mockRejectedValueOnce({ response: { data: { message: 'Gateway timeout 504' } } })
      .mockResolvedValueOnce({
        data: [],
        pagination: { hasMore: false, nextCursor: null, limit: 20 },
      });

    render(
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter>
            <CodingCataloguePage />
          </MemoryRouter>
        </ToastProvider>
      </ThemeProvider>
    );

    expect(await screen.findByText('Could not load coding problems')).toBeInTheDocument();
    expect(screen.getByText('Gateway timeout 504')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));

    await waitFor(() => {
      expect(getProblemsSpy).toHaveBeenCalledTimes(2);
      expect(screen.getByText('No matching problems')).toBeInTheDocument();
    });
  });

  it('opens mobile drawer menu, closes on Escape, and exposes >=44px mobile nav targets in DashboardLayout', async () => {
    vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: {
        data: {
          accessToken: 'tok-nav',
          user: { _id: 'u-nav', name: 'Priya', role: 'student', university: 'IITD', semester: 4 },
        },
      },
    });
    vi.spyOn(notificationService, 'getNotifications').mockResolvedValue({
      data: { notifications: [], unreadCount: 0 },
    });

    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/dashboard']}>
          <AuthProvider>
            <Routes>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<div>Mobile Dashboard Content</div>} />
              </Route>
            </Routes>
          </AuthProvider>
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(await screen.findByText('Mobile Dashboard Content')).toBeInTheDocument();

    // Open mobile navigation drawer
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    });
    expect(screen.getByRole('dialog', { name: /Navigation menu/i })).toBeInTheDocument();

    // Pressing Escape closes mobile drawer
    await act(async () => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(screen.queryByRole('dialog', { name: /Navigation menu/i })).not.toBeInTheDocument();

    // Bottom quick navigation maintains >=44px touch targets
    const mobileQuickNav = screen.getByRole('navigation', { name: /Mobile quick navigation/i });
    const links = mobileQuickNav.querySelectorAll('a');
    expect(links.length).toBeGreaterThanOrEqual(5);
    links.forEach((link) => {
      expect(link.className).toContain('min-h-[44px]');
    });
  });
});

