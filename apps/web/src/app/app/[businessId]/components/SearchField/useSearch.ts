import { useState } from "react";
import { plain } from "@/lib/text";

const MANY = 10;

export type Search = { isShown: boolean; count: number; query: string; setQuery: (query: string) => void };

export function useSearch<Item extends { name: string }>(items: Item[]): Search & { found: Item[] } {
  const [query, setQuery] = useState("");
  const isShown = items.length > MANY;
  const found = isShown ? items.filter(({ name }) => plain(name).includes(plain(query))) : items;
  return { isShown, found, count: found.length, query, setQuery };
}
