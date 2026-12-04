import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  GraduationCap,
  BookOpen,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { useAuth } from './AuthContext.jsx';
import { OAuthButtons } from './OAuthButtons.jsx';
import { Input, Select } from '../../components/index.js';

// ─── Validation schema (100% UNTOUCHED) ───────────────────────────────────────
const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['student', 'senior']).default('student'),
  university: z.string().min(2, 'University is required'),
  branch: z.string().min(2, 'Branch/Major is required'),
  semester: z.coerce.number().min(1).max(8).default(1),
});

// ─── Register Page Component ──────────────────────────────────────────────────
export const RegisterPage = () => {
  // ── All original functional hooks — UNTOUCHED ──────────────────────────────
  const { register: registerAuth } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      name: '',
      role: 'student',
      university: '',
      branch: 'Computer Science',
      semester: 1,
    },
  });

  // ── Original submission handler — UNTOUCHED ────────────────────────────────
  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerAuth(values);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.error?.message || 'Registration failed. Please try again.'
      );
    }
  };

  return (
    <div className="relative w-full max-w-[480px]">
      {/* Subtle ambient accent illumination behind signup card */}
      <div
        className="absolute -inset-1 rounded-[20px] pointer-events-none -z-10 opacity-25 dark:opacity-70 blur-md transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(255, 101, 0, 0.08) 0%, transparent 75%)',
        }}
      />

      {/* ── Signup Card ── */}
      <div className="rounded-2xl border border-surface-700 bg-card px-6 py-7 shadow-[var(--shadow-elevated)] sm:px-8 sm:py-8">
        {/* Card heading */}
        <div className="mb-6">
          <h2 className="font-display text-[22px] font-bold tracking-tight text-surface-100">
            Create your account
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-surface-400">
            Join EngineerOS to organize your studies, code, and career.
          </p>
        </div>

        {/* Server error banner — original error state logic preserved */}
        {serverError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-400"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="leading-snug">{serverError}</span>
          </div>
        )}

        {/* 1-Click Social Logins */}
        <OAuthButtons onError={setServerError} />

        <div className="relative my-4 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-surface-700" />
          </div>
          <div className="relative bg-card px-3 text-[11px] font-medium uppercase tracking-wider text-surface-400">
            Or register with email
          </div>
        </div>

        {/* ── Form — original onSubmit handler preserved ───────────────── */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
          {/* Full Name */}
          <Input
            id="name"
            label="Full Name"
            autoComplete="name"
            placeholder="Alex Smith"
            leftIcon={User}
            className="py-2.5 pl-10"
            error={errors.name?.message}
            {...register('name')}
          />

          {/* Email Address */}
          <Input
            id="email"
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="alex@stanford.edu"
            leftIcon={Mail}
            className="py-2.5 pl-10"
            error={errors.email?.message}
            {...register('email')}
          />

          {/* Password with requirement hint and visibility toggle */}
          <Input
            id="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="••••••••"
            leftIcon={Lock}
            className="py-2.5 pl-10 pr-10"
            helperText="Min 8 chars · 1 uppercase letter · 1 digit"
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

          {/* Two-column sub-fields: University & Branch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              id="university"
              label="University / College"
              autoComplete="organization"
              placeholder="MIT / Stanford / IIT"
              leftIcon={GraduationCap}
              className="py-2.5 pl-10"
              error={errors.university?.message}
              {...register('university')}
            />

            <Input
              id="branch"
              label="Branch / Major"
              placeholder="Computer Science"
              leftIcon={BookOpen}
              className="py-2.5 pl-10"
              error={errors.branch?.message}
              {...register('branch')}
            />
          </div>

          {/* Two-column sub-fields: Semester & Account Role */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              id="semester"
              label="Semester"
              className="py-2.5"
              error={errors.semester?.message}
              {...register('semester')}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s} className="bg-card text-surface-100">
                  Semester {s}
                </option>
              ))}
            </Select>

            <Select
              id="role"
              label="Account Role"
              className="py-2.5"
              error={errors.role?.message}
              {...register('role')}
            >
              <option value="student" className="bg-card text-surface-100">
                Student
              </option>
              <option value="senior" className="bg-card text-surface-100">
                Senior / Peer Mentor
              </option>
            </Select>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-cta py-2.5 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-brand-800 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating account…</span>
              </>
            ) : (
              <span>Complete Registration</span>
            )}
          </button>
        </form>

        {/* ── Footer Link ── */}
        <p className="mt-5 text-center text-[13px] text-surface-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-700 dark:text-brand-400 transition-colors duration-150 hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
