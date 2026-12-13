// library
import axios from "axios";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";

// env
import { SERVER_HOST } from "@/config/env";

// utiles
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";

import { socket } from "@/app/_layout";

const logOut = async () => {
  try {
    const refreshToken = await SecureStore.getItemAsync("refreshToken");
    await axios.get(`${SERVER_HOST}/api/v1/auth/mobile/logout`, {
      headers: { Authorization: `Bearer ${refreshToken}` },
    });
    SecureStore.deleteItemAsync("refreshToken");
    (await socket).close();
    router.dismissAll();
    router.replace("/(auth)/signin");
  } catch {
    SecureStore.deleteItemAsync("refreshToken");
    (await socket).close();
    router.dismissAll();
    router.replace("/(auth)/signin");
  }
};

const updateExpoPushToken = async (
  isRetry = false,
  { expo_push_token }: { expo_push_token: string },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.put(
      `${SERVER_HOST}/api/v1/auth/mobile/push-token`,
      { expo_push_token },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      updateExpoPushToken(true, { expo_push_token }),
    );
  }
};

export { logOut, updateExpoPushToken };
