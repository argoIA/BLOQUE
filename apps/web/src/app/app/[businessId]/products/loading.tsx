import { Skeleton } from "@/components/Skeleton";
import { PageTitle } from "../components/PageTitle";

export default function ProductsLoading() {
  return (
    <>
      <div className="lg:flex lg:h-15 lg:items-center">
        <PageTitle>Productos</PageTitle>
      </div>
      <div role="status" className="mt-2">
        <span className="sr-only">Cargando…</span>
        <Skeleton className="h-6 w-60" />
        <Skeleton className="mt-6 h-15 w-full lg:hidden" />
        <Skeleton className="mt-8 h-60 w-full lg:mt-33 lg:w-85" />
      </div>
    </>
  );
}
