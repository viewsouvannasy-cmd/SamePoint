import { View, Text } from "react-native";
import Animated, { FadeInDown, Easing } from "react-native-reanimated";
import dayjs from "dayjs";
import { useState } from "react";

// components
import { UserProfile } from "@/components/avatar/UserProfile";

// api
import { useCurrentMember } from "@/context/useCurrentMember";

// utils
import {
  formatDayLabel,
  isSameGroup,
  isSameSystemMessage,
} from "@/utils/calculate";
import { ProjectChats } from "@/types/data";

interface MessageItemProps {
  item: ProjectChats;
  older: ProjectChats | undefined;
  newer: ProjectChats | undefined;
}

export function MessageItem({ item, older, newer }: MessageItemProps) {
  const { data } = useCurrentMember();

  const [isNewMessage] = useState(
    () => Date.now() - new Date(item.create_at).getTime() < 1000,
  );

  // New day = no older message, or the older message is from a different day
  const isNewDay =
    !older || !dayjs(item.create_at).isSame(older.create_at, "day");

  const isFirstInGroup = !older || !isSameGroup(older, item);
  const isLastInGroup = !newer || !isSameGroup(item, newer);

  const isPrevSameSystem = !!older && isSameSystemMessage(older, item);

  const isTimeGap =
    !isNewDay &&
    !!older &&
    dayjs(item.create_at).diff(older.create_at, "minute") >= 30;

  const entering = FadeInDown.duration(220)
    .easing(Easing.out(Easing.cubic))
    .withInitialValues({ opacity: 0, transform: [{ translateY: 12 }] });

  const isCurrentMember = item.m_id === data?.member.m_id;
  const marginTop = isNewDay ? 0 : isFirstInGroup ? 16 : 4;
  const systemMarginTop = isNewDay || isTimeGap ? 0 : isPrevSameSystem ? 4 : 16;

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

      {/* time separator gap 30 min */}
      {isTimeGap && (
        <View className={`items-center ${!older ? "mb-4" : "my-4"}`}>
          <View className="bg-background-muted rounded-full px-3 py-1">
            <Text className="text-foreground-secondary text-xs font-medium">
              {dayjs(item.create_at).isToday()
                ? dayjs(item.create_at).format("h:mm A")
                : formatDayLabel(item.create_at)}
            </Text>
          </View>
        </View>
      )}

      {item.type === "system" ? (
        <View
          className="items-center"
          style={{ marginTop: isNewDay ? 0 : systemMarginTop ? 4 : 16 }}
        >
          <View className="bg-background-muted max-w-[80%] flex-row items-center gap-2 rounded-2xl py-1 pr-3 pl-1">
            <View className="bg-background-secondary size-[20px] rounded-full">
              <UserProfile
                avatar_seed={item.avatar_seed}
                url={item.profile_url}
                size={20}
                ring={false}
              />
            </View>
            <Text className="text-foreground-secondary shrink text-sm font-medium">
              {item.user_name} {item.content}
            </Text>
          </View>
        </View>
      ) : !isCurrentMember ? (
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
