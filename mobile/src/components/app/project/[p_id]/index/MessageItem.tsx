import { View, Text } from "react-native";
import Animated, { FadeInDown, Easing } from "react-native-reanimated";
import { useState } from "react";

// components
import { UserProfile } from "@/components/avatar/UserProfile";

// api
import { useCurrentMember } from "@/context/useCurrentMember";

// utils
import { formatDayLabel, isSameDay } from "@/utils/calculate";

import { Chats } from "@/app/(project)/[p_id]";

interface MessageItemProps {
  reversedChats: Chats[];
  item: Chats;
  index: number;
}

export function MessageItem({ reversedChats, item, index }: MessageItemProps) {
  const { data } = useCurrentMember();

  const [isNewMessage] = useState(
    () => Date.now() - item.create_at.getTime() < 1000,
  );

  // Older message (appears ABOVE on screen in an inverted list)
  const older = reversedChats[index + 1];
  // Newer message (appears BELOW on screen in an inverted list)
  const newer = reversedChats[index - 1];

  // New day = no older message, or the older message is from a different day
  const isNewDay = !older || !isSameDay(older.create_at, item.create_at);

  // First in group (top of the group): older message is from another sender or another day
  const isFirstInGroup = !older || older.m_id !== item.m_id || isNewDay;

  // Last in group (bottom of the group): newer message is from another sender or another day
  const isLastInGroup =
    !newer ||
    newer.m_id !== item.m_id ||
    !isSameDay(newer.create_at, item.create_at);

  const entering = FadeInDown.duration(220)
    .easing(Easing.out(Easing.cubic))
    .withInitialValues({ opacity: 0, transform: [{ translateY: 12 }] });

  const isCurrentMember = item.m_id === data?.m_id;

  const marginTop = isNewDay ? 0 : isFirstInGroup ? 16 : 4;

  return (
    <Animated.View entering={isNewMessage ? entering : undefined}>
      {/* day separator  */}
      {isNewDay && (
        <View className={`items-center ${!older ? "mb-4" : "my-4"}`}>
          <View className="bg-background-muted rounded-full px-3 py-1">
            <Text className="text-foreground-secondary text-xs font-medium">
              {formatDayLabel(item.create_at)}
            </Text>
          </View>
        </View>
      )}

      {!isCurrentMember ? (
        <View
          className="flex-row items-end gap-3"
          style={{ marginTop: marginTop }}
        >
          <View className="h-[28px] w-[28px]">
            {isLastInGroup && (
              <UserProfile
                avatar_seed="sdf"
                url={null}
                size={28}
                ring={false}
              />
            )}
          </View>
          <View className="max-w-[80%] gap-1">
            {isFirstInGroup && (
              <Text className="text-foreground-secondary text-sm font-medium">
                {item.user_name}
              </Text>
            )}

            <View className="bg-background-muted w-full rounded-t-2xl rounded-br-2xl rounded-bl-md px-3.5 py-3">
              <Text className="text-foreground font-medium">
                {item.content}
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View className="items-end" style={{ marginTop: marginTop }}>
          <View className="max-w-[80%] rounded-t-2xl rounded-br-md rounded-bl-2xl bg-blue-500 px-3.5 py-3">
            <Text className="font-medium text-white">{item.content}</Text>
          </View>
        </View>
      )}
    </Animated.View>
  );
}
