import { View, Text, Platform } from "react-native";

// content
import { useCurrentProjectDataHeader } from "@/context/currentProjectDataHeader";

interface ProjectHeaderSubProps {
  title: string;
}

export function ProjectHeaderSub({ title }: ProjectHeaderSubProps) {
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
          {title}
        </Text>
        <Text className="text-foreground-secondary">{data?.project_name}</Text>
      </View>
    </View>
  );
}
