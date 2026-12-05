/**
 * Calm layout-matched skeleton placeholders while Library data loads.
 */
export default function LibrarySkeleton() {
  return (
    <div className="flex flex-col gap-8 animate-pulse" aria-busy="true" aria-label="Loading library">
      {/* Toolbar skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="h-10 w-full max-w-md rounded-[8px] border border-outline-variant bg-surface-container" />
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-36 rounded-[8px] border border-outline-variant bg-surface-container-low" />
          <div className="h-10 w-40 rounded-[8px] border border-outline-variant bg-surface-container-low" />
          <div className="hidden h-10 w-32 rounded-[8px] border border-outline-variant bg-surface-container-low sm:block" />
        </div>
      </div>

      {/* Continue Studying cards skeleton */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="h-5 w-36 rounded bg-surface-container" />
          <div className="h-4 w-32 rounded bg-surface-container-low" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((card) => (
            <div
              key={card}
              className="flex h-36 flex-col justify-between rounded-[12px] border border-outline-variant bg-surface-container-low p-4"
            >
              <div className="space-y-2.5">
                <div className="h-4 w-3/4 rounded bg-surface-container" />
                <div className="h-3.5 w-full rounded bg-surface-container" />
              </div>
              <div className="h-3 w-1/2 rounded bg-surface-container" />
            </div>
          ))}
        </div>
      </div>

      {/* Files table skeleton */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="h-5 w-24 rounded bg-surface-container" />
          <div className="h-4 w-24 rounded bg-surface-container-low" />
        </div>
        <div className="overflow-hidden rounded-[12px] border border-outline-variant bg-surface-container-low">
          <div className="h-10 border-b border-outline-variant bg-surface-container" />
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 border-b border-outline-variant/60 px-4 py-4 last:border-b-0"
            >
              <div className="flex items-center gap-3">
                <div className="h-4 w-4 rounded bg-surface-container" />
                <div className="h-4 w-48 rounded bg-surface-container" />
              </div>
              <div className="hidden h-3.5 w-24 rounded bg-surface-container md:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
