import { listed, lowerFirst } from "@/lib/text";
import type { Load } from "./load";

export const namesIn = ({ lines, entry }: Load) =>
  listed([...lines, entry].filter(({ name }) => name.trim()).map(({ name }) => lowerFirst(name.trim())));
