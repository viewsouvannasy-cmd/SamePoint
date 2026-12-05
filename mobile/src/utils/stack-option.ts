import { Stack } from "expo-router";

import type { ComponentProps } from "react";

type ScreenOptions = ComponentProps<typeof Stack.Screen>["options"];

export const normalOptionHeader = (
  isDark: boolean,
  { ...props }: ScreenOptions,
): ScreenOptions => {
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
