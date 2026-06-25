import { Skeleton } from "@/components/ui/skeleton";

export function CardSkeleton() {
  return (
    <div className="w-[160px] shrink-0 sm:w-[180px]">
      <Skeleton className="aspect-[2/3] w-full rounded-xl" />
      <div className="mt-2 space-y-1.5 px-1">
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-3 w-1/2 rounded" />
      </div>
    </div>
  );
}

export function BannerSkeleton() {
  return (
    <section className="relative flex min-h-[60vh] items-end overflow-hidden">
      <Skeleton className="absolute inset-0" />
      <div className="relative z-10 flex w-full max-w-4xl flex-col gap-4 p-6 pb-12 sm:p-10 sm:pb-16">
        <Skeleton className="h-10 w-3/4 rounded sm:h-12 md:h-14" />
        <Skeleton className="h-16 w-full max-w-2xl rounded" />
        <div className="flex gap-3">
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
    </section>
  );
}

export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
