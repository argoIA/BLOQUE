import type { Metadata } from "next";
import { MoreMenu } from "../components/MoreMenu";

export const metadata: Metadata = { title: "Más · Bloque" };

export default async function MorePage({ params }: PageProps<"/app/[businessId]/more">) {
  return <MoreMenu businessId={(await params).businessId} />;
}
