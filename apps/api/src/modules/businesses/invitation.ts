import { z } from "zod";

export const newInvitationSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  role: z.enum(["owner", "seller"]),
});

export const cancellationSchema = z.object({ status: z.literal("cancelled") });

export type NewInvitation = z.output<typeof newInvitationSchema>;
export type Invitation = NewInvitation & { id: string; expiresAt: string };
