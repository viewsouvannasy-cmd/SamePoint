import z from "zod";

import { numberId } from "./common.js";

export const getUserInfoSchema = z.object({
  user_id: numberId,
});

export const changeUserNameSchema = z.object({
  user_id: numberId,
  new_name: z
    .string({ error: "Please provide your new name" })
    .trim()
    .min(3, "Name must be at least 3 characters")
    .max(30, "Name must be at most 30 characters"),
});

export const InviteSchema = z.object({
  user_id: numberId,
  inbox_id: numberId,
});

export const acceptInviteSchema = InviteSchema.extend({
  position: z
    .string({ error: "Position is required" })
    .trim()
    .min(1, "Position is required")
    .max(100, "Position must be 100 characters or less"),
});
