import { createContext, useContext } from "react";
import type { ProductsView } from "./products/productsView";
import type { Role } from "./team/team";

export type Viewer = { firstName: string; businessName: string; role: Role; view: ProductsView };

export const ViewerContext = createContext<Viewer | null>(null);

export function useViewer() {
  const viewer = useContext(ViewerContext);
  if (!viewer) throw new Error("useViewer needs a ViewerProvider");
  return viewer;
}
