import { router, Stack } from "expo-router";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { QueryClientProvider } from "@tanstack/react-query";
import { useColorScheme } from "react-native";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useEffect } from "react";
import * as Notifications from "expo-notifications";

// components
import { renderProjectScreen } from "@/components/app/Screen/projectScreen";
import { renderUserScreen } from "@/components/app/Screen/userScreen";

// config
import queryClient from "@/config/query-client";

// api
import connectWebSocket from "@/api/ws/ws";

import "../global.css";

export const socket = connectWebSocket();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // handle catch notification
  useEffect(() => {
    function getNotifyData(notification: Notifications.Notification) {
      return notification.request.content.data;
    }

    function redirect(url: string) {
      if (typeof url === "string") {
        router.push(url as any);
      }
    }

    // open add by clicking notify
    const last = Notifications.getLastNotificationResponse();
    if (last?.notification) {
      const data = getNotifyData(last?.notification);
      if (data?.type === "invite") {
        const url = data.url as string;
        redirect(url);
        return;
      }
    }

    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = getNotifyData(response.notification);
        if (data?.type === "invite") {
          const url = data.url as string;
          redirect(url);
          return;
        }
      },
    );

    return () => sub.remove();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <BottomSheetModalProvider>
          <KeyboardProvider>
            <Stack>
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="(tab)" options={{ headerShown: false }} />
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />

              {/* ================ project ============= */}
              {renderProjectScreen(isDark)}

              {/* ================== setting =================== */}
              {renderUserScreen(isDark)}
            </Stack>
          </KeyboardProvider>
        </BottomSheetModalProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
