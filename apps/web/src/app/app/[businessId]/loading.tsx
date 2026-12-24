import { BlockLoader } from "@/components/BlockLoader";

export default function Loading() {
  return (
    <p role="status" className="flex h-10.5 items-center">
      <BlockLoader />
      <span className="sr-only">Cargando…</span>
    </p>
  );
}
