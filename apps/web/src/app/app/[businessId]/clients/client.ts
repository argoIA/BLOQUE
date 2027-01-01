import type { Client } from "@bloque/api/types";
import { sameName } from "@/lib/text";

export type Seller = { id: string; name: string; you: boolean };
export type ClientsData = { clients: Client[]; sellers: Seller[]; at: number };
export type ClientDraft = {
  name: string;
  pays: "on-delivery" | "credit";
  days: string;
  sellerId: string;
  contactName: string;
  phone: string;
};

const usualDays = "15";

export const emptyClient = (sellers: Seller[]): ClientDraft => ({
  name: "",
  pays: "credit",
  days: usualDays,
  sellerId: sellers.find(({ you }) => you)?.id ?? "",
  contactName: "",
  phone: "",
});

export const draftOf = ({ name, creditDays, sellerId, contactName, phone }: Client): ClientDraft => ({
  name,
  pays: creditDays === null ? "on-delivery" : "credit",
  days: String(creditDays ?? usualDays),
  sellerId,
  contactName: contactName ?? "",
  phone: phone ?? "",
});

export const isClientStarted = ({ name, contactName, phone }: ClientDraft) =>
  [name, contactName, phone].some((text) => text.trim() !== "");

export function parseClient(saved: string | null): ClientDraft | null {
  try {
    const draft = saved && (JSON.parse(saved) as ClientDraft);
    if (!draft) return null;
    const { name, days, sellerId, contactName, phone } = draft;
    const isWhole = [name, days, sellerId, contactName, phone].every((text) => typeof text === "string");
    return isWhole && isClientStarted(draft) ? draft : null;
  } catch {
    return null;
  }
}

const isTerm = (days: string) => /^\d{1,3}$/.test(days) && Number(days) >= 1 && Number(days) <= 365;

export function checkClient({ name, pays, days, sellerId }: ClientDraft, sellers: Seller[], others: Client[]) {
  const isTaken = others.some((other) => sameName(other.name, name));
  const isAttended = sellers.length === 0 || sellers.some(({ id }) => id === sellerId);

  return {
    ...(!name.trim() && { name: "Escribe el nombre del cliente." }),
    ...(isTaken && { name: takenName }),
    ...(pays === "credit" && !isTerm(days) && { days: "Escribe un número de 1 a 365." }),
    ...(!isAttended && { seller: "Elige quién lo atiende." }),
  } as Partial<Record<string, string>>;
}

export const takenName = "Ya tienes un cliente con ese nombre. Añade algo que lo distinga, como la zona.";
export const attendedName = "Ya está registrado. Habla con el dueño.";

export const toContent = ({ name, pays, days, sellerId, contactName, phone }: ClientDraft, sellers: Seller[]) => ({
  name: name.trim(),
  creditDays: pays === "credit" ? Number(days) : null,
  contactName: contactName.trim() || null,
  phone: phone.trim() || null,
  sellerId: sellers.length > 0 ? sellerId : null,
});

export const hasChanged = (draft: ClientDraft, client: Client, sellers: Seller[]) =>
  JSON.stringify(toContent(draft, sellers)) !== JSON.stringify(toContent(draftOf(client), sellers));

export const termText = (creditDays: number | null) =>
  creditDays === null ? "Al entregar" : `A ${creditDays} ${creditDays === 1 ? "día" : "días"}`;
