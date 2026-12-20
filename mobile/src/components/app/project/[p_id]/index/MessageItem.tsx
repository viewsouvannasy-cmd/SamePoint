import { View, Text } from "react-native";

// components
import { UserProfile } from "@/components/avatar/UserProfile";

// api
import { useCurrentMember } from "@/context/useCurrentMember";
import { formatDayLabel, isSameDay } from "@/utils/calculate";

// utils

interface MessageItemProps {
  chats: {
    m_id: number;
    user_name: string;
    content: string;
    create_at: Date;
  }[];
  item: { m_id: number; user_name: string; content: string; create_at: Date };
  index: number;
}

export function MessageItem({ chats, item, index }: MessageItemProps) {
  const { data } = useCurrentMember();

  const prev = chats[index - 1];
  const next = chats[index + 1];

  const isNewDay = !prev || !isSameDay(prev.create_at, item.create_at);
  //   const isLastOfDay = !next || !isSameDay(next.create_at, item.create_at);

  const isFirstInGroup = !prev || prev.m_id !== item.m_id;
  const isLastInGroup = !next || next.m_id !== item.m_id;

  const isCurrentMember = item.m_id === data?.m_id;

  return (
    <>
      {/* day separator  */}
      {isNewDay && (
        <View className={`items-center ${index === 0 ? "mb-4" : "my-4"}`}>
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
          style={{ marginTop: index === 0 ? 0 : isFirstInGroup ? 16 : 4 }}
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
        <View
          className="items-end"
          style={{ marginTop: index === 0 ? 0 : isFirstInGroup ? 16 : 4 }}
        >
          <View className="max-w-[80%] rounded-t-2xl rounded-br-md rounded-bl-2xl bg-blue-500 px-3.5 py-3">
            <Text className="font-medium text-white">{item.content}</Text>
          </View>
        </View>
      )}
    </>
  );
}
