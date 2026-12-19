import { z } from "zod";
import { uuidSchema } from "../common/identifier.schema.js";

export const inviteStatusSchema = z.enum([
  "PENDING",
  "ACCEPTED",
  "DECLINED",
  "CANCELLED",
]);

export type InviteStatus = z.infer<typeof inviteStatusSchema>;

export const createInviteSchema = z.object({
  groupId: uuidSchema,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
});

export type CreateInviteDTO = z.infer<typeof createInviteSchema>;
