import { View, Text, TextInput, useColorScheme, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";
import dayjs from "dayjs";

// components
import { UserProfile } from "@/components/avatar/UserProfile";
import Icon from "@/components/icon/Icon";
import SipnnerLoad from "@/components/load-state/SipnnerLoad";
import LoadingDots from "@/components/load-state/LoadingDots";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

// api
import {
  useChangeMemberPosition,
  useDeleteMember,
  useGetMemberDetail,
} from "@/api/project/member/member";

const Member = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const router = useRouter();

  const [isFocusRole, setIsFocusRole] = useState(false);

  const { m_id } = useLocalSearchParams();

  const { data: currentMember } = useCurrentMember();

  const { data } = useGetMemberDetail(
    currentMember?.project.p_id,
    Number(m_id),
  );
  const memberData = data?.data[0];

  const [draftRole, setDraftRole] = useState<string | null>(null);
  const inputRole = draftRole ?? memberData?.position ?? "";

  const { mutate, isPending } = useChangeMemberPosition();
  const { mutate: deleteMember, isPending: isPendingDeleteMember } =
    useDeleteMember();

  const handleChangeMemberPosition = () => {
    if (
      !currentMember ||
      !m_id ||
      inputRole === memberData?.position ||
      !inputRole
    ) {
      return;
    }

    setIsFocusRole(false);
    mutate({
      p_id: currentMember.project.p_id,
      m_id: Number(m_id),
      new_position: inputRole,
    });
  };

  const handleDeleteMember = () => {
    if (!m_id || !currentMember || isPendingDeleteMember) {
      return;
    }

    deleteMember(
      {
        p_id: currentMember.project.p_id,
        m_id: Number(m_id),
      },
      {
        onSuccess: () => {
          router.back();
        },
      },
    );
  };

  return (
    <View
      className="bg-background flex-1 justify-between px-5 pt-5 pb-4"
      style={{ paddingBottom: insets.bottom }}
    >
      <View className="gap-5">
        <View className="bg-background-secondary-muted gap-3 rounded-3xl p-4">
          <View className="flex-row items-center gap-4">
            <View className="bg-border h-14 w-14 items-center justify-center rounded-full">
              {memberData && (
                <UserProfile
                  avatar_seed={memberData.avatar_seed}
                  url={memberData.profile_url}
                />
              )}
            </View>
            <View>
              <Text className="text-foreground text-2xl font-semibold">
                {memberData?.user_name}
              </Text>
              <Text className="text-foreground-secondary text-lg">
                {memberData?.position}
              </Text>
            </View>
          </View>
          <View className="border-border flex-row items-center justify-between border-t pt-2">
            <Text className="text-foreground-secondary">Joined</Text>
            <Text className="text-foreground font-medium">
              {dayjs(memberData?.create_at).format("MMM D, YYYY")}
            </Text>
          </View>
        </View>

        <View className="gap-2">
          <Text className="text-foreground-secondary text-sm font-semibold">
            ROLE
          </Text>

          <View className="relative justify-center">
            <TextInput
              className={`bg-background-secondary-muted rounded-xl border ${isFocusRole ? "border-blue-500" : "border-transparent"}`}
              placeholderTextColor="rgb(120,120,120)"
              readOnly={!currentMember?.member.is_owner}
              onFocus={() => setIsFocusRole(true)}
              onBlur={() => setIsFocusRole(false)}
              maxLength={100}
              style={{
                paddingTop: 14,
                paddingBottom: 14,
                paddingLeft: 14,
                paddingRight: 50,
                color: isDark ? "#ffffff" : "#000000",
              }}
              onChangeText={setDraftRole}
              value={inputRole}
            />
            {currentMember?.member.is_owner && (
              <View className="absolute right-4 flex-row items-center">
                {isPending ? (
                  <SipnnerLoad color={isDark ? "#ffffff" : "#000000"} />
                ) : inputRole === memberData?.position ? (
                  <Icon
                    name="compose"
                    size={20}
                    color={isDark ? "#ffffff" : "#000000"}
                  />
                ) : (
                  <Pressable
                    onPress={handleChangeMemberPosition}
                    className="bg-background-inverse rounded-2xl px-3 py-2 active:opacity-75"
                  >
                    <Text className="text-foreground-inverse">save</Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
          <Text className="text-foreground-secondary text-sm">
            Shown next to their name in the project
          </Text>
        </View>
      </View>

      {currentMember?.member.is_owner &&
        memberData?.m_id !== currentMember?.member.m_id && (
          <Pressable
            onPress={handleDeleteMember}
            disabled={isPendingDeleteMember}
            className="bg-error-muted mb-4 h-14 flex-row items-center justify-center-safe gap-2 rounded-full px-5"
          >
            {!isPendingDeleteMember ? (
              <Text className="text-error font-semibold">Remove member</Text>
            ) : (
              <LoadingDots
                count={4}
                size={6}
                spacing={4}
                color={colorScheme === "dark" ? "#a72d27" : "#d93025"}
                variant="fade"
              />
            )}
          </Pressable>
        )}
    </View>
  );
};

export default Member;
