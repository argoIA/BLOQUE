import { redirect } from "next/navigation";
import { readMembership } from "./membership";

export async function readOwner(params: Promise<{ businessId: string }>, home: "inventory" | "products") {
  const { userId, business } = await readMembership((await params).businessId);
  const path = `/app/${business.id}/${home}`;
  if (business.role !== "owner") redirect(path);
  return { userId, businessId: business.id, home: path };
}
