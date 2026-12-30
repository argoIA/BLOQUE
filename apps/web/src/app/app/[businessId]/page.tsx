import type { Metadata } from "next";
import { firstNameOf } from "@/lib/shortName";
import { HomeBoard } from "./components/HomeBoard";
import { Remember } from "./components/Remember";
import { homeForOwner, homeForSeller } from "./home";
import { readMaterials } from "./inventory/readInventory";
import { readMembership } from "./membership";
import { readProducts } from "./products/readProducts";
import { readTeam } from "./team/readTeam";

export const metadata: Metadata = { title: "Inicio · Bloque" };

async function readHome(businessId: string) {
  const [team, materials, products] = await Promise.all([
    readTeam(businessId),
    readMaterials(businessId),
    readProducts(businessId),
  ]);
  return homeForOwner(team, { materials, products });
}

export default async function HomePage({ params }: PageProps<"/app/[businessId]">) {
  const { profile, business } = await readMembership((await params).businessId);
  const home = business.role === "owner" ? await readHome(business.id) : homeForSeller(business.name);

  const page = { businessId: business.id, firstName: firstNameOf(profile.firstName), home };

  return (
    <>
      <Remember page={page} />
      <HomeBoard {...page} />
    </>
  );
}
