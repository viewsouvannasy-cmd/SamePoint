import z from "zod";

import {
  searchUserToJoinPorjectSchema,
  projectDetailCommonSchema,
} from "../project-valid.js";

import { numberId } from "../../common.js";

export const searchProjectMembersSchema = searchUserToJoinPorjectSchema;

export const memberDetailCommonSchema = projectDetailCommonSchema.extend({
  m_id: numberId,
});

export const changeMemberPositionSchema = memberDetailCommonSchema.extend({
  new_position: z
    .string({ error: "New position is required" })
    .trim()
    .min(1, "New position is required")
    .max(100, "New position must be 100 characters or less"),
});

export const sendMessageSchema = memberDetailCommonSchema.extend({
  content: z.string({ error: "Plase provide some content" }).trim().min(1),
});
