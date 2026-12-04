import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from './AuthContext.jsx';
import { OAuthButtons } from './OAuthButtons.jsx';
import { Input } from '../../components/index.js';

// ─── Validation schema (100% UNTOUCHED) ───────────────────────────────────────
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

// ─── Login Page ───────────────────────────────────────────────────────────────
export const LoginPage = () => {
  // ── All original functional hooks — UNTOUCHED ──────────────────────────────
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromState = location.state?.from;
  const from = fromState
    ? `${fromState.pathname || '/dashboard'}${fromState.search || ''}${fromState.hash || ''}`
    : '/dashboard';
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // ── Original Form Submission Logic — UNTOUCHED ────────────────────────────
  const onSubmit = async (data) => {
    try {
      setServerError('');
      await login(data);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          'Invalid email or password. Please verify your credentials or use the demo accounts below.'
      );
    }
  };

  // ── Original Demo Fill Helper — UNTOUCHED ─────────────────────────────────
  const fillDemoAccount = (email, password) => {
    setValue('email', email, { shouldValidate: true, shouldDirty: true });
    setValue('password', password, { shouldValidate: true, shouldDirty: true });
    setServerError('');
  };

  return (
    <div className="relative w-full max-w-[430px]">
      {/* Subtle ambient accent illumination behind login card */}
      <div
        className="absolute -inset-1 rounded-[20px] pointer-events-none -z-10 opacity-25 dark:opacity-70 blur-md transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(255, 101, 0, 0.08) 0%, transparent 75%)',
        }}
      />

      {/* ── Login Card ── */}
      <div className="rounded-2xl border border-surface-700 bg-card px-6 py-7 shadow-[var(--shadow-elevated)] sm:px-8 sm:py-8">
        {/* Card heading */}
        <div className="mb-7">
          <h2 className="font-display text-[22px] font-bold tracking-tight text-surface-100">
            Welcome back
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-surface-400">
            Enter your credentials to access your engineering workspace.
          </p>
        </div>

        {/* Server error banner — original error state logic preserved */}
        {serverError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-400"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="leading-snug">{serverError}</span>
          </div>
        )}

        {/* 1-Click Social Logins */}
        <OAuthButtons onError={setServerError} />

        <div className="relative my-5 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-surface-700" />
          </div>
          <div className="relative bg-card px-3 text-[11px] font-medium uppercase tracking-wider text-surface-400">
            Or continue with credentials
          </div>
        </div>

        {/* ── Form — original onSubmit handler preserved ───────────────── */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {/* Email Address with connected label/id */}
          <Input
            id="email"
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="student@university.edu"
            leftIcon={Mail}
            className="py-2.5 pl-10"
            error={errors.email?.message}
            {...register('email')}
          />

          {/* Password with connected label/id and visibility toggle */}
          <Input
            id="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            leftIcon={Lock}
            className="py-2.5 pl-10 pr-10"
            error={errors.password?.message}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="min-w-[28px] min-h-[28px] inline-flex items-center justify-center text-surface-400 transition-colors duration-150 hover:text-surface-100 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
                aria-label={showPassword ? 'Hide characters' : 'Show characters'}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            }
            {...register('password')}
          />

          {/* Sign In submit button — original submit type and loading state */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-cta py-2.5 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-brand-800 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in…</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* ── Quick Demo Logins — all handlers and credentials untouched ── */}
        <div className="mt-6 border-t border-surface-700 pt-5">
          <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-surface-400">
            Quick Demo Logins
          </p>
          <div className="grid grid-cols-3 gap-2">
            {/* Student — original onClick handler preserved */}
            <button
              type="button"
              onClick={() => fillDemoAccount('student@engineeros.dev', 'Password123')}
              className="rounded-lg border border-surface-700 bg-elevated/70 px-2 py-2 text-[12px] font-medium text-surface-100 transition-colors duration-150 hover:border-surface-600 hover:bg-elevated active:scale-[0.99]"
            >
              Student
            </button>

            {/* Senior / Alumni — original onClick handler preserved */}
            <button
              type="button"
              onClick={() => fillDemoAccount('senior@engineeros.dev', 'Password123')}
              className="rounded-lg border border-surface-700 bg-elevated/70 px-2 py-2 text-[12px] font-medium text-surface-100 transition-colors duration-150 hover:border-surface-600 hover:bg-elevated active:scale-[0.99]"
            >
              Senior
            </button>

            {/* Admin — original onClick handler preserved */}
            <button
              type="button"
              onClick={() => fillDemoAccount('admin@engineeros.dev', 'Password123')}
              className="rounded-lg border border-surface-700 bg-elevated/70 px-2 py-2 text-[12px] font-medium text-surface-100 transition-colors duration-150 hover:border-surface-600 hover:bg-elevated active:scale-[0.99]"
            >
              Admin
            </button>
          </div>

          {/* Seed hint — only shown on server error, original logic preserved */}
          {serverError && (
            <p className="mt-3 rounded-lg border border-surface-700 bg-elevated/60 p-2.5 text-[11px] text-surface-400">
              <span className="font-semibold text-surface-200">New machine or fresh clone?</span>{' '}
              Run{' '}
              <code className="font-mono text-brand-700 dark:text-brand-400">npm run seed</code> in the terminal to
              load demo accounts.
            </p>
          )}
        </div>

        {/* ── Footer — original Link destination preserved ──────────────── */}
        <p className="mt-6 text-center text-[13px] text-surface-400">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-brand-700 dark:text-brand-400 transition-colors duration-150 hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
