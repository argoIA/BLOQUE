import type { Client, Member } from "@bloque/api/types";
import { cache } from "react";
import { businessApi, readBody } from "../businessApi";
import { readMembership } from "../membership";
import { fullName } from "../team/team";
import type { ClientsData } from "./client";

export const readClients = cache(async (businessId: string): Promise<ClientsData> => {
  const { business } = await readMembership(businessId);
  const { api, param } = await businessApi(businessId);
  const at = Date.now();
  const [{ clients }, members] = await Promise.all([
    api.clients.$get({ param }).then((response) => readBody<{ clients: Client[] }>(response, "clients")),
    business.role === "owner"
      ? api.members.$get({ param }).then((response) => readBody<{ members: Member[] }>(response, "members"))
      : null,
  ]);
  const sellers = (members?.members ?? []).map((member) => ({ id: member.id, name: fullName(member), you: member.you }));
  return { at, clients, sellers };
});
