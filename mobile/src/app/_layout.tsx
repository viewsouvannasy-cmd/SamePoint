import { Stack } from "expo-router";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { QueryClientProvider } from "@tanstack/react-query";
import { useColorScheme, Text, View, Platform } from "react-native";

import queryClient from "@/config/query-client";

import "../global.css";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  return (
    <QueryClientProvider client={queryClient}>
      <KeyboardProvider>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tab)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />

          {/* ================ project ============= */}
          <Stack.Screen
            name="(project)/create-project"

            options={{
              headerStyle: {
                backgroundColor: isDark ? "#111111" : "#ffffff",
              },
              title: "Create Project",
              headerTintColor: isDark ? "#ffffff" : "#000000",
              headerTitleStyle: {
                fontSize: 18,
                fontWeight: "600",
                color: isDark ? "#ffffff" : "#000000",
              },
              headerTransparent: false,
              headerBackButtonDisplayMode: "minimal",
              headerShadowVisible: false,
            }}
          />

          <Stack.Screen
            name="(project)/[p_id]"
            options={{
              headerStyle: {
                backgroundColor: isDark ? "#111111" : "#ffffff",
              },

              headerTintColor: isDark ? "#ffffff" : "#000000",
              headerTitleStyle: {
                fontSize: 18,
                fontWeight: "600",
                color: isDark ? "#ffffff" : "#000000",
              },
              headerTransparent: false,
              headerBackButtonDisplayMode: "minimal",
              headerShadowVisible: false,
              headerTitle: () => (
                <View
                  className={`flex-1 flex-row items-center justify-between ${Platform.OS === "ios" ? "pr-3.5" : "pr-1"}`}
                >
                  <View>
                    <Text className="text-foreground text-2xl font-semibold">
                      Project
                    </Text>
                    <Text className="text-foreground-secondary">
                      members: 4
                    </Text>
                  </View>

                  <View className="bg-border h-10 w-10 rounded-full" />
                </View>
              ),
            }}
          />

          {/* ================== setting =================== */}
          <Stack.Screen
            name="(setting)"
            options={{
              headerStyle: {
                backgroundColor: isDark ? "#111111" : "#ffffff",
              },
              title: "Setting",
              headerTintColor: isDark ? "#ffffff" : "#000000",
              headerTitleStyle: {
                fontSize: 18,
                fontWeight: "600",
                color: isDark ? "#ffffff" : "#000000",
              },
              headerTransparent: false,
              headerBackButtonDisplayMode: "minimal",
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen
            name="(setting)/change-user-name"
            options={{
              headerStyle: {
                backgroundColor: isDark ? "#111111" : "#ffffff",
              },
              title: "Change user name",
              headerTintColor: isDark ? "#ffffff" : "#000000",
              headerTitleStyle: {
                fontSize: 18,
                fontWeight: "600",
                color: isDark ? "#ffffff" : "#000000",
              },
              headerTransparent: false,
              headerBackButtonDisplayMode: "minimal",
              headerShadowVisible: false,
            }}
          />
        </Stack>
      </KeyboardProvider>
    </QueryClientProvider>
  );
}
