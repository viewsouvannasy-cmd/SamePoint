// library
import { Pressable, View, Text, useColorScheme } from "react-native";

// components
import Avatar from "@/components/avatar/Avatar";
import Icon from "@/components/icon/Icon";

// type
import type { ProjectMembers } from "@/types/data";

interface MemberItemProps {
  item: ProjectMembers;
}

export function MemberItem({ item }: MemberItemProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  return (
    <Pressable className="bg-background-secondary-muted active:bg-border flex-row items-center justify-between px-5 py-4">
      <View className="flex-row items-center gap-4">
        <View className="bg-border flex h-11.25 w-11.25 items-center justify-center rounded-full">
          <Avatar seed={item.avatar_seed} dark={isDark} size={40} />
        </View>
        <View>
          <Text className="text-foreground text-lg font-medium">
            {item.user_name}
          </Text>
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
