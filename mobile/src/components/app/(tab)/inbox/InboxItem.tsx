// library
import { View, Text, Pressable } from "react-native";
import { useState } from "react";

// components
import { UserProfile } from "@/components/avatar/UserProfile";

// utils
import { formatInviteTime } from "@/utils/calculate";

// api
import { useAcceptInvite, useDeclinedInvite } from "@/api/user/user";

// types
import type { InboxInvite } from "@/types/data";

interface InboxItemProps {
  item: InboxInvite;
}

const InboxItem = ({ item }: InboxItemProps) => {
  const [inboxItem, setInboxItem] = useState(item);
  const { mutate: acceptInvite } = useAcceptInvite();
  const { mutate: declineInvite } = useDeclinedInvite();

  const handleAcceptInvite = () => {
    acceptInvite({
      inbox_id: item.inbox_id,
      position: item.position,
    });

    // update inbox status to accepted
    setInboxItem((prev) => ({
      ...prev,
      status: "accepted",
    }));
  };

  const handleDeclineInvite = () => {
    declineInvite({
      inbox_id: item.inbox_id,
    });

    setInboxItem((prev) => ({
      ...prev,
      status: "declined",
    }));
  };

  return (
    <View className="border-t-border flex-row gap-4 border-t p-5">
      <UserProfile
        avatar_seed={inboxItem.user_send_invite_seed}
        url={inboxItem.user_send_invite_profile_url}
      />
      <View className="flex-1">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text className="text-foreground-secondary">
              {inboxItem.user_send_invite_name} invited you to join
            </Text>
            <Text className="text-foreground text-lg font-semibold">
              {inboxItem.project_name}
            </Text>
            <Text className="text-foreground-secondary">
              Role: {inboxItem.position}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Text
              className={` ${inboxItem.status !== "pending" ? "text-foreground-secondary font-medium" : "text-blue-500"}`}
            >
              {formatInviteTime(inboxItem.create_at)}
            </Text>
            {inboxItem.status === "pending" && (
              <View className="h-3 w-3 rounded-full bg-blue-500" />
            )}
          </View>
        </View>

        {inboxItem.status === "pending" && (
          <View className="mt-4 flex-row gap-4">
            <Pressable
              onPress={handleAcceptInvite}
              className="just flex-1 items-center rounded-xl bg-blue-500 py-3.5 active:opacity-80"
            >
              <Text className="font-semibold text-white">Accpet</Text>
            </Pressable>
            <Pressable
              onPress={handleDeclineInvite}
              className="bg-background-muted just flex-1 items-center rounded-xl py-3.5"
            >
              <Text className="text-foreground font-semibold">Decline</Text>
            </Pressable>
          </View>
        )}
        {inboxItem.status === "accepted" && (
          <Text className="text-foreground-agree mt-2 text-[15px] font-semibold">
            Accepted
          </Text>
        )}
        {inboxItem.status === "declined" && (
          <Text className="text-foreground-secondary mt-2 text-[15px] font-semibold">
            Declined
          </Text>
        )}
      </View>
    </View>
  );
};

export default InboxItem;
