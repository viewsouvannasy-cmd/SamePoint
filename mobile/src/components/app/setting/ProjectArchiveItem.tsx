import { View, Text, useColorScheme, Pressable } from "react-native";
import { router } from "expo-router";

// components
import Icon from "@/components/icon/Icon";
import SipnnerLoad from "@/components/load-state/SipnnerLoad";

// api
import { useArchiveProject } from "@/api/project/project";

// type
import type { ProjectArchive } from "@/types/data";

interface ProjectArchiveItemProps {
  item: ProjectArchive;
}

const ProjectArchiveItem = ({ item }: ProjectArchiveItemProps) => {
  const colorScheme = useColorScheme();

  const isDark = colorScheme === "dark";

  const { mutate, isPending } = useArchiveProject();

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/(project)/[p_id]",
          params: { p_id: item.p_id },
        })
      }
      className="border-border bg-card-project flex-row items-center justify-between gap-5 rounded-full border py-3 pr-3 pl-6.5 active:opacity-60"
    >
      <View className="flex-1">
        <Text
          className="text-foreground flex-1 text-[17px] font-semibold"
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item.project_name}
        </Text>
        <Text className="text-foreground-secondary">
          {item.describe ? item.describe : "No describe"}
        </Text>
      </View>
      <Pressable
        onPress={() => {
          mutate({ p_id: item.p_id, archive: true });
        }}
        className="border-border active:bg-border h-11 w-11 items-center justify-center rounded-full border"
      >
        {!isPending ? (
          <Icon name="restore" color={isDark ? "#fff" : "#000"} />
        ) : (
          <SipnnerLoad color={isDark ? "#fff" : "#000"} />
        )}
      </Pressable>
    </Pressable>
  );
};

export default ProjectArchiveItem;
