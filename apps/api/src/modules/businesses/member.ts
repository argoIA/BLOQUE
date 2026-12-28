import { z } from "zod";
import type { Profile } from "../users/profile.ts";
import type { Invitation } from "./invitation.ts";

export const memberChangeSchema = z.union([
  z.strictObject({ role: z.enum(["owner", "seller"]) }),
  z.strictObject({ status: z.literal("inactive") }),
]);

export type MemberChange = z.output<typeof memberChangeSchema>;
export type Member = Profile & { id: string; email: string; role: Invitation["role"]; you: boolean };
