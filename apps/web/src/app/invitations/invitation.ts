import { apiFor } from "@/lib/api";

export const roleNames = { owner: "dueño", seller: "vendedor" };

export async function readInvitation(id: string) {
  const response = await apiFor().invitations[":id"].$get({ param: { id: encodeURIComponent(id) } });
  if (response.ok) return (await response.json()).invitation;
  if (response.status === 404 || response.status === 409) return null;
  throw new Error("Reading the invitation failed");
}

export async function joinBusiness(token: string, id: string) {
  const response = await apiFor(token).invitations[":id"].$patch({
    param: { id: encodeURIComponent(id) },
    json: { status: "accepted" },
  });
  if (response.ok) return (await response.json()).member.businessId;
  if (response.status < 500) return null;
  throw new Error(`Accepting the invitation failed with ${response.status}`);
}

export function isFor(invitation: { email: string }, email: string) {
  return invitation.email === email.toLowerCase();
}
