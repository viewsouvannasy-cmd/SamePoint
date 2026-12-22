import { View, Text, Pressable, useColorScheme } from "react-native";
import Animated from "react-native-reanimated";

// components
import { UserProfile } from "@/components/avatar/UserProfile";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

// api
import {
  useGetProjectInvitation,
  useCancelProjectInvitation,
} from "@/api/project/project";

// utils
import { formatInviteTime } from "@/utils/calculate";
import LoadingDots from "@/components/load-state/LoadingDots";

const Invites = () => {
  const isDark = useColorScheme() === "dark";

  const { data: currentMember } = useCurrentMember();
  const { data } = useGetProjectInvitation(currentMember?.project.p_id);

  const { mutate, isPending } = useCancelProjectInvitation();

  const handleCancelInvite = (inbox_id: number) => {
    if (!currentMember) return;

    mutate({
      p_id: currentMember.project.p_id,
      inbox_id: inbox_id,
    });
  };

  return (
    <View className="bg-background flex-1 pt-4">
      <Animated.FlatList
        data={data?.data}
        keyExtractor={(item) => String(item.inbox_id)}
        renderItem={({ item }) => (
          <View className="border-border flex-row items-start gap-4 border-t p-5">
            <UserProfile
              avatar_seed={item.to_user_avatar_seed}
              url={item.to_user_profile_url}
              size={50}
            />
            <View className="flex-1">
              <View className="flex-row items-center justify-between gap-2">
                <Text
                  className="text-foreground flex-1 text-[18px] font-semibold"
                  ellipsizeMode="tail"
                  numberOfLines={1}
                >
                  {item.to_user_name}
                </Text>
                <Text
                  className={`rounded-full p-1 px-3 text-sm font-medium capitalize ${
                    item.status === "accepted"
                      ? "bg-background-agree-muted text-foreground-agree"
                      : item.status === "declined"
                        ? "bg-background-muted text-border-strong"
                        : "bg-background-warming text-foreground-warming"
                  }`}
                >
                  {item.status}
                </Text>
              </View>
              <Text className="text-foreground-secondary text-sm">
                Role: {item.status}
              </Text>
              <Text className="text-foreground-secondary text-sm">
                <Text className="capitalize">{item.status}</Text>{" "}
                {formatInviteTime(item.create_at)}
              </Text>

              {item.status !== "accepted" && (
                <Pressable
                  onPress={() => handleCancelInvite(item.inbox_id)}
                  disabled={isPending}
                  className={`bg-background-muted mt-3 h-12 items-center justify-center rounded-xl ${
                    isPending ? "opacity-70" : "active:opacity-60"
                  }`}
                >
                  {!isPending ? (
                    <Text className="text-foreground font-medium">
                      Cancel invite
                    </Text>
                  ) : (
                    <LoadingDots
                      count={4}
                      size={5}
                      spacing={4}
                      color={isDark ? "#fff" : "#000"}
                      variant="fade"
                    />
                  )}
                </Pressable>
              )}
            </View>
          </View>
        )}
        ListFooterComponent={<View className="mb-15" />}
      />
    </View>
  );
};

export default Invites;
