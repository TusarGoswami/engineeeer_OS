import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout.jsx';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { ProtectedRoute } from '../components/ProtectedRoute.jsx';
import { PublicOnlyRoute } from '../components/PublicOnlyRoute.jsx';
import { RouteFallback } from '../components/RouteFallback.jsx';
import { ErrorBoundary } from '../components/ErrorBoundary.jsx';

const lazyRoute = (loader, exportName) =>
  lazy(() => loader().then(mod => ({ default: mod[exportName] || mod.default })));

// Route-level code-split pages
const LandingPage = lazyRoute(() => import('../features/landing/LandingPage.jsx'), 'LandingPage');
const LoginPage = lazyRoute(() => import('../features/auth/LoginPage.jsx'), 'LoginPage');
const RegisterPage = lazyRoute(() => import('../features/auth/RegisterPage.jsx'), 'RegisterPage');
const OAuthCallbackPage = lazyRoute(
  () => import('../features/auth/OAuthCallbackPage.jsx'),
  'OAuthCallbackPage'
);
const DashboardPage = lazyRoute(
  () => import('../features/dashboard/DashboardPage.jsx'),
  'DashboardPage'
);
const ProfilePage = lazyRoute(() => import('../features/profile/ProfilePage.jsx'), 'ProfilePage');
const PublicProfilePage = lazyRoute(
  () => import('../features/profile/PublicProfilePage.jsx'),
  'PublicProfilePage'
);
const AcademicsPage = lazyRoute(
  () => import('../features/academics/AcademicsPage.jsx'),
  'AcademicsPage'
);
const CodingCataloguePage = lazyRoute(
  () => import('../features/coding/CodingCataloguePage.jsx'),
  'CodingCataloguePage'
);
const ProblemSolvePage = lazyRoute(
  () => import('../features/coding/ProblemSolvePage.jsx'),
  'ProblemSolvePage'
);
const GateCataloguePage = lazyRoute(
  () => import('../features/gate/GateCataloguePage.jsx'),
  'GateCataloguePage'
);
const GateTestPage = lazyRoute(() => import('../features/gate/GateTestPage.jsx'), 'GateTestPage');
const GateResultPage = lazyRoute(
  () => import('../features/gate/GateResultPage.jsx'),
  'GateResultPage'
);
const AiAssistantPage = lazyRoute(
  () => import('../features/ai-assistant/AiAssistantPage.jsx'),
  'AiAssistantPage'
);
const InterviewHubPage = lazyRoute(
  () => import('../features/interviews/InterviewHubPage.jsx'),
  'InterviewHubPage'
);
const InterviewSessionPage = lazyRoute(
  () => import('../features/interviews/InterviewSessionPage.jsx'),
  'InterviewSessionPage'
);
const AssessmentCataloguePage = lazyRoute(
  () => import('../features/assessments/AssessmentCataloguePage.jsx'),
  'AssessmentCataloguePage'
);
const AssessmentTakePage = lazyRoute(
  () => import('../features/assessments/AssessmentTakePage.jsx'),
  'AssessmentTakePage'
);
const AssessmentReviewPage = lazyRoute(
  () => import('../features/assessments/AssessmentReviewPage.jsx'),
  'AssessmentReviewPage'
);
const CommunityForumPage = lazyRoute(
  () => import('../features/community/CommunityForumPage.jsx'),
  'CommunityForumPage'
);
const PostDetailPage = lazyRoute(
  () => import('../features/community/PostDetailPage.jsx'),
  'PostDetailPage'
);
const AdminStudioPage = lazyRoute(
  () => import('../features/admin/AdminStudioPage.jsx'),
  'AdminStudioPage'
);

export const router = createBrowserRouter([
  // Public Landing Page (Redirects authenticated visitors to /dashboard)
  {
    path: '/',
    element: (
      <ErrorBoundary>
        <PublicOnlyRoute>
          <Suspense fallback={<RouteFallback fullScreen label="Loading EngineerOS landing page" />}>
            <LandingPage />
          </Suspense>
        </PublicOnlyRoute>
      </ErrorBoundary>
    ),
  },

  // Authentication & OAuth Routes
  {
    element: <PublicLayout />,
    children: [
      {
        path: '/login',
        element: (
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        ),
      },
      {
        path: '/register',
        element: (
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        ),
      },
      {
        path: '/signup',
        element: (
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        ),
      },
      { path: '/auth/callback', element: <OAuthCallbackPage /> },
    ],
  },
  {
    path: '/u/:username',
    element: (
      <ErrorBoundary>
        <Suspense fallback={<RouteFallback fullScreen />}>
          <PublicProfilePage />
        </Suspense>
      </ErrorBoundary>
    ),
  },

  // Isolated Full-Viewport Exam Routes (No sidebar / navigation escape)
  {
    element: (
      <ProtectedRoute>
        <div className="min-h-dvh bg-canvas text-surface-100 px-3 py-3 sm:px-6 sm:py-4">
          <ErrorBoundary>
            <Suspense fallback={<RouteFallback fullScreen />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </div>
      </ProtectedRoute>
    ),
    children: [
      { path: '/gate/test/:id', element: <GateTestPage /> },
      { path: '/assessments/take/:id', element: <AssessmentTakePage /> },
    ],
  },

  // Protected Dashboard Routes
  {
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/academics', element: <AcademicsPage /> },
      { path: '/coding', element: <CodingCataloguePage /> },
      { path: '/coding/solve/:slug', element: <ProblemSolvePage /> },
      { path: '/gate', element: <GateCataloguePage /> },
      { path: '/gate/results/:id', element: <GateResultPage /> },
      { path: '/ai-assistant', element: <AiAssistantPage /> },
      { path: '/interviews', element: <InterviewHubPage /> },
      { path: '/interviews/:id', element: <InterviewSessionPage /> },
      { path: '/assessments', element: <AssessmentCataloguePage /> },
      {
        path: '/assessments/review/:id',
        element: (
          <ProtectedRoute allowedRoles={['contentAdmin', 'platformAdmin']}>
            <AssessmentReviewPage />
          </ProtectedRoute>
        ),
      },
      { path: '/community', element: <CommunityForumPage /> },
      { path: '/community/:id', element: <PostDetailPage /> },
      {
        path: '/admin',
        element: (
          <ProtectedRoute allowedRoles={['contentAdmin', 'platformAdmin']}>
            <AdminStudioPage />
          </ProtectedRoute>
        ),
      },
    ],
  },

  // 404 Catch-All
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export default router;
