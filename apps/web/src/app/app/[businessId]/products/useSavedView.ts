import { useSyncExternalStore } from "react";
import { type ProductsView, toView, viewCookie } from "./productsView";

const readView = () => toView(new RegExp(`${viewCookie}=(\\w+)`).exec(document.cookie)?.[1]);
const neverChanges = () => () => {};

export const useSavedView = (first: ProductsView) => useSyncExternalStore(neverChanges, readView, () => first);
