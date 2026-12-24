import { Skeleton } from "@/components/Skeleton";
import { PageTitle } from "../components/PageTitle";

export default function TeamLoading() {
  return (
    <>
      <PageTitle>Equipo</PageTitle>
      <div role="status" className="mt-2 flex h-6.5 items-center">
        <span className="sr-only">Cargando…</span>
        <Skeleton className="h-4 w-105" />
      </div>
    </>
  );
}
