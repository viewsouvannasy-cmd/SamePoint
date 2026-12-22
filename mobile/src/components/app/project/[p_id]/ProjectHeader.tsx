import { View, Text, Platform } from "react-native";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

import { UserProfile } from "@/components/avatar/UserProfile";

export function ProjectHeader() {
  const { data } = useCurrentMember();

  return (
    <View
      className={`flex-1 flex-row items-center justify-between gap-3 ${Platform.OS === "ios" ? "pr-3.5" : "pr-1"}`}
    >
      <View className="flex-1">
        <Text
          className="text-foreground text-xl font-semibold"
          ellipsizeMode="tail"
          numberOfLines={1}
        >
          {data?.project.project_name}
        </Text>
        <Text className="text-foreground-secondary">
          members: {data?.project.member_seeds?.length}
        </Text>
      </View>

      <View className="flex-row items-center">
        {data?.project.member_seeds?.slice(0, 3).map((item, index) => {
          return (
            <View key={index} className="bg-background -ml-5 rounded-full p-1">
              <UserProfile
                avatar_seed={item.avatar_seed}
                url={item.profile_url}
                size={33}
                ring={false}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}
