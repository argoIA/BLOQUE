import type { Metadata } from "next";
import { firstNameOf } from "@/lib/shortName";
import { HomeClear } from "./components/HomeClear";
import { HomeList } from "./components/HomeList";
import { PageTitle } from "./components/PageTitle";
import { homeFor } from "./home";
import { readMembership } from "./membership";
import { readTeam } from "./team/readTeam";

export const metadata: Metadata = { title: "Inicio · Bloque" };

export default async function HomePage({ params }: PageProps<"/app/[businessId]">) {
  const { profile, business } = await readMembership((await params).businessId);
  const home = homeFor(await readTeam(business.id), business.name);

  return (
    <>
      <PageTitle>Hola, {firstNameOf(profile.firstName)}</PageTitle>
      {"items" in home ? <HomeList {...home} href={`/app/${business.id}/team`} /> : <HomeClear {...home} />}
    </>
  );
}
