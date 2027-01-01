"use server";

import { refresh } from "next/cache";
import { apiFor } from "@/lib/api";
import { readSession } from "@/lib/supabase/server";
import type { InvitationResult, MemberChange, NewInvitation } from "./team";

export type TeamResult<Value = null> =
  | { status: "done"; value: Value }
  | { status: "failed" | "outdated" | "signed-out" };

async function attempt<Value>(work: (token: string) => Promise<TeamResult<Value>>): Promise<TeamResult<Value>> {
  const session = await readSession({ readOnly: false });
  if (!session) return { status: "signed-out" };

  try {
    return await work(session.token);
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

function refused(status: number): { status: "failed" | "outdated" } {
  if (![403, 404, 409].includes(status)) {
    console.error(`Changing the team failed with ${status}`);
    return { status: "failed" };
  }
  refresh();
  return { status: "outdated" };
}

export async function inviteMembers(
  businessId: string,
  invitations: NewInvitation[],
): Promise<TeamResult<InvitationResult[]>> {
  return attempt(async (token) => {
    const response = await apiFor(token).businesses[":businessId"].invitations.$post({
      param: { businessId: encodeURIComponent(businessId) },
      json: { invitations },
    });
    if (!response.ok) return refused(response.status);

    const { invitations: results } = await response.json();
    refresh();
    if (results.every(({ outcome }) => outcome === "failed")) return { status: "failed" };
    return { status: "done", value: results };
  });
}

export async function cancelInvitation(businessId: string, id: string): Promise<TeamResult> {
  return attempt(async (token) => {
    const response = await apiFor(token).businesses[":businessId"].invitations[":id"].$patch({
      param: { businessId: encodeURIComponent(businessId), id: encodeURIComponent(id) },
      json: { status: "cancelled" },
    });
    if (!response.ok) return refused(response.status);

    refresh();
    return { status: "done", value: null };
  });
}

function sendChange(token: string, businessId: string, id: string, change: MemberChange) {
  return apiFor(token).businesses[":businessId"].members[":id"].$patch({
    param: { businessId: encodeURIComponent(businessId), id: encodeURIComponent(id) },
    json: change,
  });
}

export async function changeMember(businessId: string, id: string, change: MemberChange): Promise<TeamResult> {
  return attempt(async (token) => {
    const response = await sendChange(token, businessId, id, change);
    if (!response.ok) return refused(response.status);

    refresh();
    return { status: "done", value: null };
  });
}

export async function leaveBusiness(businessId: string, id: string, change: MemberChange): Promise<TeamResult> {
  return attempt(async (token) => {
    const response = await sendChange(token, businessId, id, change);
    if (response.ok || response.status === 404) return { status: "done", value: null };
    return refused(response.status);
  });
}
