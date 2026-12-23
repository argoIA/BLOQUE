import { z } from "zod";

const requiredName = z.string().trim().min(1);

export const profileSchema = z.object({
  firstName: requiredName,
  lastName: requiredName,
  profileColor: z.enum(["violet", "indigo", "teal", "plum", "fuchsia", "orange"]),
});

export type Profile = z.infer<typeof profileSchema>;
