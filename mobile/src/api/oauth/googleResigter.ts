import { useMutation } from "@tanstack/react-query";

import googleResigter from "./googleResigter-func";

import { updateExpoPushToken } from "../auth/auth-func";

// store
import { resigterForPush } from "@/store/notification/notification";

const useGoogleResigter = () => {
  return useMutation({
    mutationFn: googleResigter,
    onSuccess: async () => {
      try {
        const expo_push_token = await resigterForPush();

        // skip send api if token is null
        if (!expo_push_token) {
          return;
        }

        // update expo push token
        await updateExpoPushToken(false, { expo_push_token });
      } catch (error) {
        console.error("Failed to register/update push token:", error);
      }
    },
  });
};

export default useGoogleResigter;
