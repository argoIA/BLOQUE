import { Skeleton } from "@/components/Skeleton";

export function InnerLoading() {
  return (
    <div data-inner role="status">
      <span className="sr-only">Cargando…</span>
      <Skeleton className="mt-2 h-6 w-24" />
      <Skeleton className="mt-6 h-8 w-64 lg:h-10" />
      <Skeleton className="mt-10 h-15 w-full lg:max-w-100" />
      <Skeleton className="mt-7 h-15 w-full lg:max-w-100" />
      <Skeleton className="mt-7 h-15 w-full lg:max-w-100" />
    </div>
  );
}
