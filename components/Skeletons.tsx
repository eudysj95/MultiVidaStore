interface SkeletonBlockProps {
  className?: string;
}

function SkeletonBlock({ className = "" }: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={`bg-gray-200/80 animate-pulse ${className}`}
    />
  );
}

interface ProductGridSkeletonProps {
  count?: number;
  gridClassName?: string;
}

export function ProductGridSkeleton({
  count = 8,
  gridClassName = "grid grid-cols-2 md:grid-cols-4 gap-6",
}: ProductGridSkeletonProps) {
  return (
    <div className={gridClassName} aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-card overflow-hidden shadow-card flex flex-col"
        >
          <div className="aspect-square bg-gray-100 flex items-center justify-center">
            <SkeletonBlock className="h-16 w-16 rounded-full" />
          </div>
          <div className="p-4 pb-2 space-y-2">
            <SkeletonBlock className="h-4 w-3/4 rounded-full" />
            <SkeletonBlock className="h-5 w-1/2 rounded-full" />
          </div>
          <div className="p-4 pt-0 space-y-2">
            <SkeletonBlock className="h-10 w-full rounded-control" />
            <SkeletonBlock className="h-10 w-full rounded-control" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-brand-bg" aria-hidden="true">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-2">
        <SkeletonBlock className="h-4 w-64 rounded-full" />
      </div>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-square bg-white rounded-card shadow-card animate-pulse" />
          <div className="bg-white rounded-card shadow-card p-6 sm:p-8 space-y-4">
            <SkeletonBlock className="h-4 w-24 rounded-full" />
            <SkeletonBlock className="h-8 w-3/4 rounded-full" />
            <SkeletonBlock className="h-20 w-full rounded-control" />
            <SkeletonBlock className="h-32 w-full rounded-control" />
            <SkeletonBlock className="h-12 w-full rounded-control" />
          </div>
        </div>
      </main>
    </div>
  );
}

interface CategoryGridSkeletonProps {
  count?: number;
}

export function CategoryGridSkeleton({ count = 6 }: CategoryGridSkeletonProps) {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-6"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`rounded-card bg-white shadow-card ${
            index % 5 === 0 ? "col-span-2 aspect-[2/1]" : "aspect-square"
          }`}
        />
      ))}
    </div>
  );
}
