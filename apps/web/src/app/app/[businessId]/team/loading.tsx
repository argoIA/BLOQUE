import { Skeleton } from "@/components/Skeleton";
import { PageTitle } from "../components/PageTitle";

export default function TeamLoading() {
  return (
    <>
      <div className="lg:flex lg:h-15 lg:items-center">
        <PageTitle>Equipo</PageTitle>
      </div>
      <div role="status" className="mt-8 lg:mt-10">
        <span className="sr-only">Cargando…</span>
        <Skeleton className="h-7 w-40" />
        <Skeleton className="mt-4 h-79 w-full" />
      </div>
    </>
  );
}
