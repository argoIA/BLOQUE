import type { ProfileColor } from "@/components/Avatar/profileColors";

export type Role = "owner" | "seller";

export type TeamMember = {
  id: string;
  firstName: string;
  lastName: string;
  profileColor: ProfileColor;
  email: string;
  role: Role;
  you: boolean;
  clientCount: number | null;
};

export type SentInvitation = {
  id: string;
  email: string;
  role: Role;
  state: "current" | "expired" | "failed";
  when: string;
  day: string;
};

export type NewInvitation = { id: string; email: string; role: Role };
export type InvitationResult = NewInvitation & { outcome: "sent" | "failed" | "already_member" | "already_invited" };
export type MemberChange = { role: Role } | { status: "inactive"; clientsGoTo?: string };
export type Notice = { tone: "success" | "warning"; title: string; text: string };

export const roleNames: Record<Role, string> = { seller: "Vendedor", owner: "Dueño" };

export const fullName = ({ firstName, lastName }: Pick<TeamMember, "firstName" | "lastName">) =>
  `${firstName} ${lastName}`;

export const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
export const invitationCount = (count: number) => plural(count, "invitación", "invitaciones");
