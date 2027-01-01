import { useState, useSyncExternalStore } from "react";
import type { SwitchOption } from "@/components/SwitchGroup";
import { type ListView, toListView } from "./listViewCookie";

const YEAR = 60 * 60 * 24 * 365;
const neverChanges = () => () => {};

export function useListView(cookie: string, first: ListView) {
  const read = () => toListView(new RegExp(`${cookie}=(\\w+)`).exec(document.cookie)?.[1]);
  const saved = useSyncExternalStore(neverChanges, read, () => first);
  const [chosen, setChosen] = useState<ListView | null>(null);

  return {
    view: chosen ?? saved,
    choose(next: ListView) {
      setChosen(next);
      document.cookie = `${cookie}=${next}; path=/; max-age=${YEAR}; samesite=lax`;
    },
  };
}

export const listViews = (what: string): SwitchOption<ListView>[] => [
  { value: "list", label: "Lista", hint: `Lista: un ${what} por fila.`, icon: "list" },
  { value: "columns", label: "Columnas", hint: `Columnas: cada ${what} en la columna de su estado.`, icon: "columns" },
];
