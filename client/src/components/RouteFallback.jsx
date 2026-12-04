import { Skeleton } from './Skeleton.jsx';

/**
 * Lightweight accessible Suspense boundary fallback rendered while lazy route chunks load.
 */
export const RouteFallback = ({ fullScreen = false, label = 'Loading workspace view' }) => {
  if (fullScreen) {
    return (
      <div
        role="status"
        aria-label={label}
        className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-8"
      >
        <div className="w-full max-w-lg space-y-4">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
          <span className="sr-only">{label}</span>
        </div>
      </div>
    );
  }

  return (
    <div role="status" aria-label={label} className="space-y-5 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-3.5 w-72 max-w-full" />
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
      </div>
      <Skeleton className="h-56 w-full rounded-xl" />
      <span className="sr-only">{label}</span>
    </div>
  );
};

export default RouteFallback;

