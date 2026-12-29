import { z } from "zod";

export const newInvitationSchema = z.object({
  id: z.uuid(),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  role: z.enum(["owner", "seller"]),
});

export const newInvitationsSchema = z
  .object({ invitations: z.array(newInvitationSchema).min(1).max(100) })
  .refine(({ invitations }) => new Set(invitations.map(({ email }) => email)).size === invitations.length);

export const cancellationSchema = z.object({ status: z.literal("cancelled") });
export const acceptanceSchema = z.object({ status: z.literal("accepted") });

export type NewInvitation = z.output<typeof newInvitationSchema>;
export type Invitation = NewInvitation & { expiresAt: string };
export type PendingInvitation = Invitation & { emailed: boolean };
export type InvitationResult = NewInvitation & {
  outcome: "sent" | "failed" | "already_member" | "already_invited";
};
export type ReceivedInvitation = Pick<Invitation, "id" | "role" | "expiresAt"> & {
  businessName: string;
  status: "pending" | "accepted";
};
export type InvitationPreview = NewInvitation &
  Pick<ReceivedInvitation, "businessName" | "status"> & { invitedByName: string | null };
export type AcceptedMember = { businessId: string; role: Invitation["role"] };
