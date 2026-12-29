import { Skeleton } from "@/components/Skeleton";

export default function HomeLoading() {
  return (
    <div role="status">
      <span className="sr-only">Cargando…</span>
      <div className="flex h-9 items-center lg:h-10.5">
        <Skeleton className="h-7 w-44 lg:h-8 lg:w-52" />
      </div>
      <Skeleton className="mt-8 h-7 w-48 lg:mt-10" />
      <Skeleton className="mt-4 h-26 w-full lg:max-w-170" />
    </div>
  );
}
