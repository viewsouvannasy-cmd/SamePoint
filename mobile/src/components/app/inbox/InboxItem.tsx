// library
import { View, Text, useColorScheme, Pressable } from "react-native";

// components
import Avatar from "@/components/avatar/Avatar";

// utils
import { formatInviteTime } from "@/utils/calculate";

// types
import type { InboxInvite } from "@/types/data";

interface InboxItemProps {
  item: InboxInvite;
}

const InboxItem = ({ item }: InboxItemProps) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View className="border-t-border flex-row gap-4 border-t p-5">
      <Avatar seed={item.user_send_invite_seed} dark={isDark} />
      <View className="flex-1">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text className="text-foreground-secondary">
              {item.user_send_invite_name} invited you to join
            </Text>
            <Text className="text-foreground text-lg font-semibold">
              {item.project_name}
            </Text>
            <Text className="text-foreground-secondary">
              Role: {item.position}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Text
              className={` ${item.status !== "pending" ? "text-foreground-secondary font-medium" : "text-blue-500"}`}
            >
              {formatInviteTime(item.create_at)}
            </Text>
            {item.status === "pending" && (
              <View className="h-3 w-3 rounded-full bg-blue-500" />
            )}
          </View>
        </View>

        {item.status === "pending" && (
          <View className="mt-4 flex-row gap-4">
            <Pressable className="just flex-1 items-center rounded-xl bg-blue-500 py-3.5">
              <Text className="font-semibold text-white">Accpet</Text>
            </Pressable>
            <Pressable className="bg-background-muted just flex-1 items-center rounded-xl py-3.5">
              <Text className="text-foreground font-semibold">Decline</Text>
            </Pressable>
          </View>
        )}
        {item.status === "accepted" && (
          <Text className="text-foreground-agree mt-2 text-[15px] font-semibold">
            Accepted
          </Text>
        )}
        {item.status === "declined" && (
          <Text className="text-foreground-secondary mt-2 text-[15px] font-semibold">
            Declined
          </Text>
        )}
      </View>
    </View>
  );
};

export default InboxItem;
