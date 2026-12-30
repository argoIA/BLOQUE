import type { Metadata } from "next";
import { firstNameOf } from "@/lib/shortName";
import { HomeClear } from "./components/HomeClear";
import { HomeList } from "./components/HomeList";
import { Outbox } from "./components/Outbox";
import { PageTitle } from "./components/PageTitle";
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

  return (
    <>
      <PageTitle>Hola, {firstNameOf(profile.firstName)}</PageTitle>
      <Outbox />
      {"items" in home ? <HomeList {...home} base={`/app/${business.id}`} /> : <HomeClear {...home} />}
    </>
  );
}
