export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse space-y-3">
          <div className="aspect-[3/4] w-full rounded-lg bg-neutral-200" />
          <div className="h-3 w-1/3 bg-neutral-200 rounded" />
          <div className="h-4 w-3/4 bg-neutral-200 rounded" />
          <div className="h-4 w-1/4 bg-neutral-200 rounded" />
        </div>
      ))}
    </div>
  );
}

