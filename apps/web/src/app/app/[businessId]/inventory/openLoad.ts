import type { Supplier } from "@bloque/api/types";
import { pickSupplier, type Shelf } from "./changeLoad";
import type { Load } from "./load";

export function openLoad(draft: Load, asked: Supplier | undefined, shelf: Shelf): { load: Load; swapTo: string | null } {
  if (!asked) return { load: draft, swapTo: null };
  const picked = pickSupplier(draft, asked.name, shelf);
  return picked.step === "swap" ? { load: draft, swapTo: picked.next } : { load: picked.load, swapTo: null };
}
