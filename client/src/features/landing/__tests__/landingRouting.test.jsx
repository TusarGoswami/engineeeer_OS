import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '../../../context/ThemeContext.jsx';
import { AuthProvider } from '../../auth/AuthContext.jsx';
import { ProtectedRoute } from '../../../components/ProtectedRoute.jsx';
import { PublicOnlyRoute } from '../../../components/PublicOnlyRoute.jsx';
import { PublicLayout } from '../../../layouts/PublicLayout.jsx';
import { LandingPage } from '../LandingPage.jsx';
import { LoginPage } from '../../auth/LoginPage.jsx';
import { RegisterPage } from '../../auth/RegisterPage.jsx';
import { authService } from '../../../services/auth.service.js';
import { router } from '../../../app/router.jsx';

function renderAppRoutes(initialEntry = '/') {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AuthProvider>
          <Routes>
            <Route
              path="/"
              element={
                <PublicOnlyRoute>
                  <LandingPage />
                </PublicOnlyRoute>
              }
            />
            <Route element={<PublicLayout />}>
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <RegisterPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicOnlyRoute>
                    <RegisterPage />
                  </PublicOnlyRoute>
                }
              />
            </Route>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Protected Dashboard View</div>
                </ProtectedRoute>
              }
            />
            <Route
              path="/coding/solve/two-sum"
              element={
                <ProtectedRoute>
                  <div>Intended Deep Coding Route</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    </ThemeProvider>
  );
}

describe('Phase 3 Landing Page Routing, /signup Alias & Auth Redirects', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defines /, /login, /register, /signup, and /dashboard in application router config', () => {
    const paths = router.routes.flatMap(route => [
      route.path,
      ...(route.children?.map(c => c.path) || []),
    ]);

    expect(paths).toContain('/');
    expect(paths).toContain('/login');
    expect(paths).toContain('/register');
    expect(paths).toContain('/signup');
    expect(paths).toContain('/dashboard');
  });

  it('shows LandingPage to unauthenticated visitors on / and navigates to /signup and /login', async () => {
    vi.spyOn(authService, 'refresh').mockRejectedValue(new Error('No session'));

    const { unmount } = renderAppRoutes('/');

    expect(
      await screen.findByRole('heading', { name: /Your engineering journey/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /GitHub Repository/i })).toHaveAttribute(
      'href',
      'https://github.com/TusarGoswami/engineeeer_OS'
    );

    const getStartedLinks = screen.getAllByRole('link', { name: /Get Started/i });
    expect(getStartedLinks[0]).toHaveAttribute('href', '/signup');
    fireEvent.click(getStartedLinks[0]);

    expect(
      await screen.findByRole('heading', { name: /Create your account/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Developer Productivity Platform/i).length).toBeGreaterThan(0);
    unmount();

    renderAppRoutes('/register');
    expect(
      await screen.findByRole('heading', { name: /Create your account/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Developer Productivity Platform/i).length).toBeGreaterThan(0);
  });

  it('redirects already-authenticated users from /, /login, /signup, and /register to /dashboard', async () => {
    const authedSession = {
      accessToken: 'valid-token',
      user: { _id: 'u1', name: 'Test User', role: 'student' },
    };

    for (const path of ['/', '/login', '/signup', '/register']) {
      vi.spyOn(authService, 'refresh').mockResolvedValueOnce(authedSession);
      const { unmount } = renderAppRoutes(path);
      expect(await screen.findByText('Protected Dashboard View')).toBeInTheDocument();
      unmount();
    }
  });

  it('preserves intended destination on ProtectedRoute bounce -> Login -> redirect back cleanly', async () => {
    vi.spyOn(authService, 'refresh').mockRejectedValueOnce(new Error('Unauthorized'));
    const loginSpy = vi.spyOn(authService, 'login').mockResolvedValueOnce({
      accessToken: 'fresh-token',
      user: { _id: 'u2', name: 'Coder User', role: 'student' },
    });

    renderAppRoutes('/coding/solve/two-sum');

    // Unauthenticated visitor bounces cleanly to /login
    expect(await screen.findByRole('heading', { name: /Welcome back/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'student@engineeros.dev' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'Password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledTimes(1);
    });

    // Returns directly to intended deep route instead of getting overwritten to /dashboard
    expect(await screen.findByText('Intended Deep Coding Route')).toBeInTheDocument();
  });

  it('keeps LoginPage mounted and preserves error feedback on failed login inside PublicOnlyRoute', async () => {
    vi.spyOn(authService, 'refresh').mockRejectedValueOnce(new Error('No cookie'));
    vi.spyOn(authService, 'login').mockRejectedValueOnce({
      response: { data: { message: 'Invalid credentials provided' } },
    });

    renderAppRoutes('/login');

    expect(await screen.findByRole('heading', { name: /Welcome back/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'student@engineeros.dev' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'WrongPass123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    expect(await screen.findByText('Invalid credentials provided')).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toHaveValue('student@engineeros.dev');
  });

  it('allows registering on /signup and navigates cleanly to /dashboard', async () => {
    vi.spyOn(authService, 'refresh').mockRejectedValueOnce(new Error('No cookie'));
    const registerSpy = vi.spyOn(authService, 'register').mockResolvedValueOnce({
      accessToken: 'signup-token',
      user: { _id: 'u3', name: 'Priya Sharma', role: 'student' },
    });

    renderAppRoutes('/signup');

    expect(
      await screen.findByRole('heading', { name: /Create your account/i })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Priya Sharma' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'priya@mit.edu' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'Password123' },
    });
    fireEvent.change(screen.getByLabelText(/University \/ College/i), {
      target: { value: 'MIT' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Complete Registration/i }));

    await waitFor(() => {
      expect(registerSpy).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText('Protected Dashboard View')).toBeInTheDocument();
  });
});
