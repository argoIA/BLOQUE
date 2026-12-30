import { Skeleton } from "@/components/Skeleton";
import { PageTitle } from "../components/PageTitle";

export default function InventoryLoading() {
  return (
    <>
      <div className="lg:flex lg:h-15 lg:items-center">
        <PageTitle>Inventario</PageTitle>
      </div>
      <div role="status" className="mt-2">
        <span className="sr-only">Cargando…</span>
        <Skeleton className="h-6 w-60" />
        <Skeleton className="mt-6 h-15 w-full lg:hidden" />
        <Skeleton className="mt-4 h-15 w-full lg:hidden" />
        <Skeleton className="mt-8 h-79 w-full lg:mt-10" />
      </div>
    </>
  );
}
