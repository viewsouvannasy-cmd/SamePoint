// library
import { View, Text, Pressable, useColorScheme } from "react-native";
import { useRouter } from "expo-router";

// components
import { UserProfile } from "@/components/avatar/UserProfile";
import Icon from "@/components/icon/Icon";
import { StatusTasks } from "./StatusTasks";

// type
import type { ProjectItemData } from "@/types/data";

interface ProjectItemProps {
  item: ProjectItemData;
}

export function ProjectItem({ item }: ProjectItemProps) {
  const isDark = useColorScheme() === "dark";
  const router = useRouter();

  const isAllEmpty =
    item.new_task.data.length +
      item.in_review.data.length +
      item.approved.data.length ===
    0;

  const total_tasks =
    item.new_task.count + item.in_review.count + item.approved.count;

  const total_completed_tasks = item.approved.count;
  const completePretenage =
    total_tasks === 0
      ? 0
      : Math.round((total_completed_tasks / total_tasks) * 100);

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/(project)/[p_id]",
          params: { p_id: item.p_id },
        })
      }
      className="border-border bg-card-project relative gap-1 rounded-xl border p-3 transition-all active:opacity-60"
    >
      {/* header card section */}
      <View className="flex-row items-center justify-between gap-2">
        <Text
          className="text-foreground flex-1 text-lg font-semibold"
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item.project_name}
        </Text>

        {item.is_pin && (
          <Icon name="pin" size={17} color={isDark ? "#fff" : "#000"} />
        )}
      </View>

      {/* body card section */}
      <View>
        {isAllEmpty && !item.describe ? (
          <Text className="text-foreground-secondary">No describe</Text>
        ) : (
          <Text className="text-foreground-secondary">{item.describe}</Text>
        )}

        {item.new_task.data.length > 0 && (
          <StatusTasks state="new_task" item={item.new_task} />
        )}
        {item.in_review.data.length > 0 && (
          <StatusTasks state="in_review" item={item.in_review} />
        )}
        {item.approved.data.length > 0 && (
          <StatusTasks state="approved" item={item.approved} />
        )}
      </View>

      {/* footer card section */}
      <View className="mt-2 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View className="flex-row">
            {item?.member_seeds?.slice(0, 4).map((item, index) => {
              return (
                <View
                  key={index}
                  className="bg-card-project rounded-full p-0.75"
                  style={{ marginLeft: index === 0 ? 0 : -12 }}
                >
                  <UserProfile
                    avatar_seed={item.avatar_seed}
                    url={item.profile_url}
                    size={27}
                    ring={false}
                  />
                </View>
              );
            })}
          </View>
          <Text className="text-foreground-secondary">
            {item.member_seeds.length > 4 && `+${item.member_seeds.length - 4}`}
          </Text>
        </View>

        <View className="flex-1 flex-row items-center justify-end gap-3">
          <View className="bg-border-strong-muted relative h-3 w-[35%] overflow-hidden rounded-full">
            <View
              className="bg-border-strong h-3 rounded-full"
              style={{ width: `${completePretenage}%` }}
            />
          </View>
          <Text className="text-foreground-secondary font-medium">
            {total_completed_tasks}/{total_tasks}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
