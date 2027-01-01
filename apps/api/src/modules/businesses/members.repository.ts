import type { Session } from "../../lib/session.ts";
import { supabaseFor } from "../../lib/supabase.ts";
import type { Member, MemberChange } from "./member.ts";

type MemberRow = {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  profile_color: Member["profileColor"];
  email: string;
  role: Member["role"];
  client_count: number | null;
};

export type ChangeResult = "changed" | "not-found" | "owner-required" | "owner-protected" | "last-owner" | "seller-unavailable";

const refusals: Record<string, ChangeResult> = {
  BQ002: "not-found",
  BQ003: "owner-required",
  BQ008: "owner-protected",
  BQ009: "last-owner",
  BQ023: "seller-unavailable",
};

export async function findMembers({ userId, token }: Session, businessId: string): Promise<Member[] | "not-found"> {
  const { data, error } = await supabaseFor(token).rpc("find_members", { target_business_id: businessId });

  if (error?.code === "BQ002") return "not-found";
  if (error) throw error;
  return (data as MemberRow[]).map((row) => ({
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    profileColor: row.profile_color,
    email: row.email,
    role: row.role,
    you: row.user_id === userId,
    clientCount: row.client_count,
  }));
}

export async function changeMember(
  { token }: Session,
  businessId: string,
  memberId: string,
  change: MemberChange,
): Promise<ChangeResult> {
  const { error } = await supabaseFor(token).rpc("change_member", {
    target_business_id: businessId,
    target_member_id: memberId,
    ...("role" in change ? { new_role: change.role } : { new_status: change.status, clients_go_to: change.clientsGoTo }),
  });

  const refusal = error && refusals[error.code];
  if (refusal) return refusal;
  if (error) throw error;
  return "changed";
}
