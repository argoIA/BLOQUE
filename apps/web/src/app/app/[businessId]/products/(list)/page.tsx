import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Remember } from "../../components/Remember";
import { readStockData } from "../../inventory/readInventory";
import { readMembership } from "../../membership";
import { ProductsBoard } from "../components/ProductsBoard";
import { SellerProducts } from "../components/SellerProducts";
import { toView, viewCookie } from "../productsView";
import { readProducts, readSellerProducts } from "../readProducts";

export const metadata: Metadata = { title: "Productos · Bloque" };

export default async function ProductsPage({ params }: PageProps<"/app/[businessId]/products">) {
  const { business } = await readMembership((await params).businessId);
  if (business.role === "seller") {
    const page = await readSellerProducts(business.id);
    return (
      <>
        <Remember last={{ name: "sellerProducts", page }} />
        <SellerProducts {...page} />
      </>
    );
  }

  const [products, stock, saved] = await Promise.all([
    readProducts(business.id),
    readStockData(business.id),
    cookies(),
  ]);

  const view = toView(saved.get(viewCookie)?.value);

  return (
    <>
      <Remember products={products} stock={stock} view={view} />
      <ProductsBoard
        businessId={business.id}
        products={products}
        stock={stock}
        at={stock.at}
        initialView={view}
      />
    </>
  );
}
