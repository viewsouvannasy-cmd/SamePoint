// library
import { View, StatusBar, useColorScheme, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// components
import { Header } from "@/components/app/Header";
import Animated from "react-native-reanimated";

//  api
import { useGetInviteData } from "@/api/user/user";
import { InboxInvite } from "@/types/data";
import InboxItem from "@/components/app/inbox/InboxItem";

export const mockInboxInvites: InboxInvite[] = [
  {
    inbox_id: 1,
    p_id: 101,
    project_name: "Mobile Banking App",
    user_send_invite_name: "Somchai Vongsa",
    user_send_invite_seed: "aB3kP9xQ2m",
    position: "Frontend Developer",
    status: "pending",
    creaet_at: new Date("2026-11-27T09:15:00Z"),
  },
  {
    inbox_id: 2,
    p_id: 102,
    project_name: "E-commerce Platform",
    user_send_invite_name: "Anna Keomany",
    user_send_invite_seed: "Zr7tLw0cV5",
    position: "Backend Developer",
    status: "accepted",
    creaet_at: new Date("2026-11-25T14:30:00Z"),
  },
  {
    inbox_id: 3,
    p_id: 103,
    project_name: "Smart Tourism Portal",
    user_send_invite_name: "David Chanthavong",
    user_send_invite_seed: "Qn4yH8sJd1",
    position: "UI/UX Designer",
    status: "declined",
    creaet_at: new Date("2026-11-22T08:00:00Z"),
  },
  {
    inbox_id: 4,
    p_id: 104,
    project_name: "Inventory Management System",
    user_send_invite_name: "Malee Phommachanh",
    user_send_invite_seed: "Ux2fK6bN9e",
    position: "QA Engineer",
    status: "pending",
    creaet_at: new Date("2026-11-28T16:45:00Z"),
  },
  {
    inbox_id: 5,
    p_id: 105,
    project_name: "Healthcare Booking App",
    user_send_invite_name: "Kham Sisavath",
    user_send_invite_seed: "Gt5mC1vR8w",
    position: "Project Manager",
    status: "accepted",
    creaet_at: new Date("2026-11-20T11:20:00Z"),
  },
  {
    inbox_id: 6,
    p_id: 106,
    project_name: "Real-time Chat Service",
    user_send_invite_name: "Lina Xayavong",
    user_send_invite_seed: "Ys9dE3pA7h",
    position: "DevOps Engineer",
    status: "pending",
    creaet_at: new Date("2026-11-29T07:05:00Z"),
  },
  {
    inbox_id: 7,
    p_id: 107,
    project_name: "AI Resume Analyzer",
    user_send_invite_name: "Bounmy Inthavong",
    user_send_invite_seed: "Wf6jM2zT4k",
    position: "Data Scientist",
    status: "declined",
    creaet_at: new Date("2026-11-18T13:10:00Z"),
  },
  {
    inbox_id: 8,
    p_id: 101,
    project_name: "Mobile Banking App",
    user_send_invite_name: "Noy Douangdala",
    user_send_invite_seed: "Pc8hS0qL5u",
    position: "Mobile Developer",
    status: "accepted",
    creaet_at: new Date("2026-11-15T10:00:00Z"),
  },
];

function Inbox() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const { data } = useGetInviteData();
  const inboxData = data?.data;

  return (
    <View
      style={{
        paddingTop: insets.top,
        paddingRight: insets.right,
        paddingLeft: insets.left,
      }}
      className="bg-background flex-1"
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <Header tab="inbox" />

      <View className="px-5 pb-4">
        <Text className="text-foreground-secondary">
          {inboxData?.length === 0
            ? "No invite."
            : "3 pending projects invites"}
        </Text>
      </View>

      <Animated.FlatList
        data={inboxData}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => String(item.inbox_id)}
        renderItem={({ item }) => <InboxItem item={item} />}
        contentInsetAdjustmentBehavior="automatic"
      />
    </View>
  );
}

export default Inbox;
