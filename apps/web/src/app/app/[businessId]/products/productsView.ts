export type ProductsView = "cards" | "table";

export const viewCookie = "bloque-products-view";
const YEAR = 60 * 60 * 24 * 365;

export const toView = (value: string | undefined): ProductsView => (value === "table" ? "table" : "cards");

export function rememberView(view: ProductsView) {
  document.cookie = `${viewCookie}=${view}; path=/; max-age=${YEAR}; samesite=lax`;
}
