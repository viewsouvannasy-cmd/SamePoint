import { Stack } from "expo-router";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { QueryClientProvider } from "@tanstack/react-query";
import { useColorScheme } from "react-native";

// components
import { ProjectHeader } from "@/components/app/project/[p_id]/ProjectHeader";
import { ProjectHeaderSub } from "@/components/app/project/[p_id]/ProjectHeaderSub";

// config
import queryClient from "@/config/query-client";

// type
import type { ComponentProps } from "react";

import "../global.css";

type ScreenOptions = ComponentProps<typeof Stack.Screen>["options"];

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const normalOptionHeader = ({ ...props }: ScreenOptions): ScreenOptions => {
    return {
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
      ...props,
    };
  };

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
            options={normalOptionHeader({ title: "Create project" })}
          />

          <Stack.Screen
            name="(project)/[p_id]"
            options={normalOptionHeader({
              headerTitle: () => <ProjectHeader />,
            })}
          />

          <Stack.Screen
            name="(project)/general"
            options={normalOptionHeader({
              headerTitle: () => <ProjectHeaderSub title="General" />,
            })}
          />

          <Stack.Screen
            name="(project)/add-members"
            options={normalOptionHeader({
              headerTitle: () => <ProjectHeaderSub title="Add members" />,
            })}
          />

          {/* ================== setting =================== */}
          <Stack.Screen
            name="(setting)"
            options={normalOptionHeader({ title: "Setting" })}
          />
          <Stack.Screen
            name="(setting)/change-user-name"
            options={normalOptionHeader({ title: "Change user name" })}
          />
        </Stack>
      </KeyboardProvider>
    </QueryClientProvider>
  );
}
