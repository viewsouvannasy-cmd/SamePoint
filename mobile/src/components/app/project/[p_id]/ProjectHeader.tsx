import { View, Text, useColorScheme, Platform } from "react-native";

// context
import { useCurrentProjectDataHeader } from "@/context/currentProjectDataHeader";

import Avatar from "@/components/avatar/Avatar";

export function ProjectHeader() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { data } = useCurrentProjectDataHeader();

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
          {data?.project_name}
        </Text>
        <Text className="text-foreground-secondary">
          members: {data?.member_seeds?.length}
        </Text>
      </View>

      <View className="flex-row items-center">
        {data?.member_seeds?.slice(0, 3).map((seed, index) => {
          return (
            <View key={index} className="bg-background -ml-5 rounded-full p-1">
              <Avatar seed={seed} dark={isDark} size={33} ring={false} />
            </View>
          );
        })}
      </View>
    </View>
  );
}
