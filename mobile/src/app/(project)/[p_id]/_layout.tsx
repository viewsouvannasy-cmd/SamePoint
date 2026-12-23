import { NativeTabs } from "expo-router/native-tabs";
import { useColorScheme } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

// api
import { useGetProjectDetailAndCurrentMemberInfo } from "@/api/project/project";

import { socket } from "@/app/_layout";

export default function Layout() {
  const colorScheme = useColorScheme();

  const isDark = colorScheme === "dark";
  const tintColor = isDark ? "#ffffff" : "#000000";

  const { p_id } = useLocalSearchParams();

  const { data } = useGetProjectDetailAndCurrentMemberInfo(Number(p_id));

  const { setCurrentProjectData } = useCurrentMember();

  useEffect(() => {
    if (!data) return;
    // this data is be globel state
    setCurrentProjectData(data.data[0]);
  }, [p_id, data, setCurrentProjectData]);

  // clean data when out of the page
  useEffect(() => {
    return () => setCurrentProjectData(null);
  }, [setCurrentProjectData]);

  // join websocket room
  useEffect(() => {
    if (!data?.data || !socket) return;

    const send = (payload: {
      type: "join-room" | "leave-room";
      roomId: string;
    }) => {
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(payload));
      }
    };

    const joinRoom = () =>
      send({ type: "join-room", roomId: `p_id:${data.data[0].project.p_id}` });

    // send join room message to socket when it ready
    // if not wait until it connect and send join room again
    if (socket.readyState === WebSocket.OPEN) {
      joinRoom();
    } else {
      socket.addEventListener("open", joinRoom);
    }

    return () => {
      send({
        type: "leave-room",
        roomId: `p_id:${data.data[0].project.member_seeds}`,
      });
      socket?.removeEventListener("open", joinRoom);
    };
  }, [data]);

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
