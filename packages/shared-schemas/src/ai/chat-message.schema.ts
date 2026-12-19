import { z } from "zod";

export const chatRequestSchema = z
  .object({
    messages: z
      .array(
        z.object({
          id: z.string().max(200).optional(),
          role: z.enum(["user", "assistant"]),
          parts: z
            .array(
              z.object({
                type: z.literal("text"),
                text: z.string().trim().min(1).max(2000),
              }),
            )
            .min(1)
            .max(20),
        }),
      )
      .min(1)
      .max(30),
  })
  .strict();

export type ChatRequestDTO = z.infer<typeof chatRequestSchema>;
