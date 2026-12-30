import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Remember } from "../components/Remember";
import { readMaterials } from "../inventory/readInventory";
import { readMembership } from "../membership";
import { ProductsBoard } from "./components/ProductsBoard";
import { SellerProducts } from "./components/SellerProducts";
import { toView, viewCookie } from "./productsView";
import { readProducts, readSellerProducts } from "./readProducts";

export const metadata: Metadata = { title: "Productos · Bloque" };

export default async function ProductsPage({ params }: PageProps<"/app/[businessId]/products">) {
  const { business } = await readMembership((await params).businessId);
  if (business.role === "seller") return <SellerProducts products={await readSellerProducts(business.id)} />;

  const [products, materials, saved] = await Promise.all([
    readProducts(business.id),
    readMaterials(business.id),
    cookies(),
  ]);

  const view = toView(saved.get(viewCookie)?.value);

  return (
    <>
      <Remember products={products} materials={materials} view={view} />
      <ProductsBoard
        businessId={business.id}
        products={products}
        hasMaterials={materials.some(({ status }) => status === "active")}
        initialView={view}
      />
    </>
  );
}
