import { z } from "zod";

export const newInvitationSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  role: z.enum(["owner", "seller"]),
});

export const cancellationSchema = z.object({ status: z.literal("cancelled") });
export const acceptanceSchema = z.object({ status: z.literal("accepted") });

export type NewInvitation = z.output<typeof newInvitationSchema>;
export type Invitation = NewInvitation & { id: string; expiresAt: string };
export type ReceivedInvitation = Pick<Invitation, "id" | "role" | "expiresAt"> & {
  businessName: string;
  status: "pending" | "accepted";
};
export type InvitationPreview = NewInvitation & Pick<ReceivedInvitation, "id" | "businessName" | "status">;
export type AcceptedMember = { businessId: string; role: Invitation["role"] };
