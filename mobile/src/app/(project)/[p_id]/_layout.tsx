import { NativeTabs } from "expo-router/native-tabs";
import { useColorScheme } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

// context
import { useCurrentProjectDataHeader } from "@/context/currentProjectDataHeader";

// api
import { useGetPorjectDetailPartHeader } from "@/api/project/project";

export default function Layout() {
  const colorScheme = useColorScheme();

  const isDark = colorScheme === "dark";
  const tintColor = isDark ? "#ffffff" : "#000000";

  const { p_id } = useLocalSearchParams();

  const { data } = useGetPorjectDetailPartHeader(Number(p_id));

  const { setCurrentProjectData } = useCurrentProjectDataHeader();

  useEffect(() => {
    if (!data) return;
    // this data is be globel state use with ProjectHeader component
    setCurrentProjectData(data.data[0]);
  }, [p_id, data, setCurrentProjectData]);

  // clean data when out of the page
  useEffect(() => {
    return () => setCurrentProjectData(null);
  }, [setCurrentProjectData]);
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
