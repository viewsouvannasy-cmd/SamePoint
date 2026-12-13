import z from "zod";

import { numberId } from "./common.js";

// regex validation
const EXPO_PUSH_TOKEN_REGEX = /^(Exponent|Expo)PushToken\[[a-zA-Z0-9_-]+\]$/;

const updateExpoPushTokenSchema = z.object({
  user_id: numberId,
  expo_push_token: z
    .string()
    .trim()
    .regex(EXPO_PUSH_TOKEN_REGEX, "Invalid Expo push token format"),
});

export { updateExpoPushTokenSchema };
