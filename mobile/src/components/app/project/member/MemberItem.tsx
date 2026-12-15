// library
import { Pressable, View, Text, useColorScheme } from "react-native";
import { useRouter } from "expo-router";

// components
import { UserProfile } from "@/components/avatar/UserProfile";
import Icon from "@/components/icon/Icon";

// api
import { useCurrentMember } from "@/context/useCurrentMember";

// type
import type { ProjectMembers } from "@/types/data";

interface MemberItemProps {
  item: ProjectMembers;
}

export function MemberItem({ item }: MemberItemProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const router = useRouter();

  const { data } = useCurrentMember();

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/(project)/(members)/[m_id]",
          params: { m_id: item.m_id },
        })
      }
      className="bg-background-secondary-muted active:bg-border flex-row items-center justify-between gap-5 px-4 py-4"
    >
      <View className="flex-1 flex-row items-center gap-4">
        <View className="bg-border flex h-11.25 w-11.25 items-center justify-center rounded-full">
          <UserProfile
            avatar_seed={item.avatar_seed}
            url={item.profile_url}
            size={40}
          />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text
              className="text-foreground shrink text-lg font-medium"
              ellipsizeMode="tail"
              numberOfLines={1}
            >
              {item.user_name}
            </Text>

            {item.m_id === data?.m_id && (
              <Text
                className={`rounded-full bg-purple-200 px-2.5 py-0.5 text-sm font-semibold ${
                  isDark
                    ? "bg-purple-300 text-purple-500"
                    : "bg-purple-200 text-purple-500"
                }`}
              >
                You
              </Text>
            )}
          </View>

          <Text className="text-foreground-secondary text-sm">
            Role: {item.position}
          </Text>
        </View>
      </View>

      <Icon
        name="chevron"
        size={15}
        strokeWidth={2}
        color={isDark ? "#b5b5b5" : "#525252"}
      />
    </Pressable>
  );
}
