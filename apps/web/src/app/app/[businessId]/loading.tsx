import { Skeleton } from "@/components/Skeleton";

export default function HomeLoading() {
  return (
    <div role="status" className="flex h-9 items-center lg:h-10.5">
      <span className="sr-only">Cargando…</span>
      <Skeleton className="h-7 w-70 lg:h-8 lg:w-80" />
    </div>
  );
}
