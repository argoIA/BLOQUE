import { readSession } from "./supabase/server";

export type Refusal = { status: "refused"; code: string; details: unknown };
export type ActionResult<Value = null> =
  | { status: "done"; value: Value }
  | { status: "failed" | "outdated" | "signed-out" }
  | Refusal;

const outdated = ["not_found", "owner_required", "stale_version", "already_cancelled", "nothing_to_undo"];

export async function attempt<Value>(
  work: (token: string) => Promise<ActionResult<Value>>,
): Promise<ActionResult<Value>> {
  const session = await readSession({ readOnly: false });
  if (!session) return { status: "signed-out" };

  try {
    return await work(session.token);
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

export async function explainRefusal(response: {
  status: number;
  json: () => Promise<unknown>;
}): Promise<Refusal | { status: "failed" | "outdated" }> {
  const { error } = (await response.json()) as { error: { code: string; details?: unknown } };
  if (outdated.includes(error.code)) return { status: "outdated" };
  if (response.status >= 500 || response.status === 401) {
    console.error(`The API failed with ${response.status}`);
    return { status: "failed" };
  }
  return { status: "refused", code: error.code, details: error.details ?? null };
}
