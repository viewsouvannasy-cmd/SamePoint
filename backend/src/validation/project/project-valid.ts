import z from "zod";
import { numberId } from "../common.js";

export const createProjectSchema = z.object({
  user_id: numberId,
  project_name: z
    .string({ error: "Project name is required" })
    .trim()
    .min(5, "Name must be at least 5 characters")
    .max(40, "Name must be at most 40 characters"),
  describe: z
    .string()
    .trim()
    .max(255, "Description must be at most 255 characters")
    .optional()
    .default(""),
});

export const getProjectListMoreSchema = z.object({
  user_id: numberId,
  start: z
    .number({ error: "start is requried" })
    .positive({ error: "start so be positive number" }),
});

export const archiveProjectSchema = z.object({
  user_id: numberId,
  p_id: numberId,
  archive: z.boolean({ error: "Please provide required" }),
});

export const searchProjectSchema = z.object({
  user_id: numberId,
  search: z.string().trim().toLowerCase(),
});

// ======== project detail validation ========== //
export const projectDetailCommonSchema = z.object({
  user_id: numberId,
  p_id: numberId,
});

export const searchUserToJoinPorjectSchema = projectDetailCommonSchema.extend({
  search: z
    .string({ error: "Please provide the content to search" })
    .trim()
    .toLowerCase(),
});

export const sendInvitationSchema = projectDetailCommonSchema.extend({
  position: z
    .string({ error: "Position is required" })
    .trim()
    .min(1, "Position is required")
    .max(100, "Position must be 100 characters or less"),
  to_user_id: numberId,
});

export const cancelInvitationSchema = projectDetailCommonSchema.extend({
  inbox_id: numberId,
});

export const switchPinProjectSchema = projectDetailCommonSchema.extend({
  current_pin_status: z.boolean({ error: "Please provide current pin status" }),
});
