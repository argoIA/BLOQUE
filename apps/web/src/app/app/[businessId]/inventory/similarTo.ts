import type { Material } from "@bloque/api/types";
import { plain, sameName } from "@/lib/text";

export function similarTo(name: string, materials: Material[]) {
  const typed = plain(name);
  if (typed.length < 3 || materials.some((material) => sameName(material.name, name))) return [];
  return materials
    .filter((material) => plain(material.name).includes(typed) || typed.includes(plain(material.name)))
    .slice(0, 2);
}
