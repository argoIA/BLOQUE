import type { Metadata } from "next";
import { firstNameOf } from "@/lib/shortName";
import { HomeBoard } from "../components/HomeBoard";
import { Remember } from "../components/Remember";
import { SellerHome } from "../components/SellerHome";
import { readStockData } from "../inventory/readInventory";
import { readMembership } from "../membership";
import { readProducts } from "../products/readProducts";
import { readTeam } from "../team/readTeam";

export const metadata: Metadata = { title: "Inicio · Bloque" };

export default async function HomePage({ params }: PageProps<"/app/[businessId]">) {
  const { profile, business } = await readMembership((await params).businessId);
  if (business.role === "seller") return <SellerHome />;

  const [team, stock, products] = await Promise.all([
    readTeam(business.id),
    readStockData(business.id),
    readProducts(business.id),
  ]);
  const page = { firstName: firstNameOf(profile.firstName), team, stock, products };

  return (
    <>
      <Remember last={{ name: "home", page }} stock={stock} products={products} />
      <HomeBoard {...page} />
    </>
  );
}
