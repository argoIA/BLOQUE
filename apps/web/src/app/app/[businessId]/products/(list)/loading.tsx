"use client";

import { Loading } from "@/components/Loading";
import { useLastPage } from "../../lastPages";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleProducts, sampleStock } from "../../samples";
import { useViewer } from "../../useViewer";
import { ProductsBoard } from "../components/ProductsBoard";
import { SellerProducts } from "../components/SellerProducts";
import { useSavedView } from "../useSavedView";

export default function ProductsLoading() {
  const { businessId, seen } = useOutbox();
  const { role, view: first } = useViewer();
  const view = useSavedView(first);
  const last = useLastPage("sellerProducts");
  const { stock = sampleStock, products = sampleProducts } = seen;

  return (
    <Loading>
      {role === "seller" ? (
        <SellerProducts {...(last ?? { products: sampleProducts, at: 0 })} />
      ) : (
        <ProductsBoard key={view} {...{ businessId, products, stock }} at={0} initialView={view} />
      )}
    </Loading>
  );
}
