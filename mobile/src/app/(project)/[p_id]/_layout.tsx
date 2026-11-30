import { NativeTabs } from "expo-router/native-tabs";
import { useColorScheme } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

// api
import { useGetProjectDetail } from "@/api/project/project";

export default function Layout() {
  const colorScheme = useColorScheme();

  const isDark = colorScheme === "dark";
  const tintColor = isDark ? "#ffffff" : "#000000";

  const { p_id } = useLocalSearchParams();

  const { data } = useGetProjectDetail(Number(p_id));

  return (
    <NativeTabs tintColor={tintColor}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon
          sf={{ default: "message", selected: "message.fill" }}
          src={{
            default: require("@/assets/icon/chat.png"),
            selected: require("@/assets/icon/chat-open.png"),
          }}
        />
        <NativeTabs.Trigger.Label>Chat</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="tasks">
        <NativeTabs.Trigger.Icon
          sf={{
            default: "checkmark.square",
            selected: "checkmark.square.fill",
          }}
          src={{
            default: require("@/assets/icon/tasks-outline.png"),
            selected: require("@/assets/icon/tasks.png"),
          }}
        />
        <NativeTabs.Trigger.Label>Tasks</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="setting">
        <NativeTabs.Trigger.Icon
          sf={{ default: "gearshape", selected: "gearshape.fill" }}
          src={require("@/assets/icon/setting.png")}
        />
        <NativeTabs.Trigger.Label>Setting</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
