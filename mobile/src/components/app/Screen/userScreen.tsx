import { Stack } from "expo-router";

import { normalOptionHeader } from "@/utils/stack-option";

export function renderUserScreen(isDark: boolean) {
  return [
    <Stack.Screen
      key="setting"
      name="(setting)"
      options={normalOptionHeader(isDark, { title: "Setting" })}
    />,
    <Stack.Screen
      key="change-user-name"
      name="(setting)/change-user-name"
      options={normalOptionHeader(isDark, { title: "Change user name" })}
    />,
    <Stack.Screen
      key="archive-project"
      name="(setting)/archive-project"
      options={normalOptionHeader(isDark, { title: "Archive projects" })}
    />,

    <Stack.Screen
      key="edit-profile"
      name="(setting)/edit-profile"
      options={normalOptionHeader(isDark, { title: "Edit profile" })}
    />,
  ];
}
