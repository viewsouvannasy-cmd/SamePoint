// library
import { View, Text, Pressable, useColorScheme } from "react-native";
import { useRouter } from "expo-router";
import { BottomSheetModal } from "@expo/ui/community/bottom-sheet";
import { useRef } from "react";

// components
import Icon from "@/components/icon/Icon";
import { ArchiveProjectSheet } from "@/components/app/sheet/ArchiveProjectSheet";
import { ProjectDangerSheet } from "@/components/app/sheet/ProjectDangerSheet";
import { PinProjectSheet } from "@/components/app/sheet/PinProjectSheet";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

const Setting = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const addMemberSheetRef = useRef<BottomSheetModal>(null);
  const leaveProjectSheetRef = useRef<BottomSheetModal>(null);
  const pinProjectSheetRef = useRef<BottomSheetModal>(null);

  const router = useRouter();

  const { data } = useCurrentMember();

  return (
    <>
      <View className="bg-background flex-1 gap-5 p-5">
        <View className="gap-2">
          <Text className="text-foreground-secondary text-sm font-semibold">
            PROJECT
          </Text>
          <View className="bg-border gap-px overflow-hidden rounded-3xl">
            <Pressable
              onPress={() => router.push("/(project)/general")}
              className="bg-background-secondary-muted active:bg-border flex-row items-center justify-between px-4 py-3"
            >
              <View className="flex-row items-center gap-3">
                <View className="flex h-6 w-6 items-center justify-center">
                  <Icon
                    name="unfold"
                    size={21}
                    color={isDark ? "#ffffff" : "#000000"}
                  />
                </View>
                <View>
                  <Text className="text-foreground text-lg font-medium">
                    General
                  </Text>
                  <Text className="text-foreground-secondary text-sm">
                    Name, description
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

            <Pressable
              onPress={() => pinProjectSheetRef.current?.present()}
              className="bg-background-secondary-muted active:bg-border flex-row items-center justify-between px-4 py-3"
            >
              <View className="flex-row items-center gap-3">
                <View className="flex h-6 w-6 items-center justify-center">
                  <Icon
                    name="pin"
                    size={21}
                    color={isDark ? "#ffffff" : "#000000"}
                  />
                </View>
                <View>
                  <Text className="text-foreground text-lg font-medium">
                    Pin project
                  </Text>
                  <Text className="text-foreground-secondary text-sm">
                    {data?.member.is_pin ? "Pinned" : "Not pinned"}
                  </Text>
                </View>
              </View>
              <Text className="text-foreground-secondary text-[13.5px]">
                {data?.member.is_pin ? "On" : "Off"}
              </Text>
            </Pressable>
          </View>
        </View>

        <View className="gap-2">
          <Text className="text-foreground-secondary text-sm font-semibold">
            MEMBERS
          </Text>
          <View className="bg-border gap-px overflow-hidden rounded-3xl">
            <Pressable
              onPress={() => router.push("/(project)/(members)")}
              className="bg-background-secondary-muted active:bg-border flex-row items-center justify-between px-4 py-3"
            >
              <View className="flex-row items-center gap-3">
                <View className="flex h-6 w-6 items-center justify-center">
                  <Icon
                    name="members"
                    size={21}
                    color={isDark ? "#ffffff" : "#000000"}
                  />
                </View>
                <View>
                  <Text className="text-foreground text-lg font-medium">
                    Members & roles
                  </Text>
                  <Text className="text-foreground-secondary text-sm">
                    {data?.project.member_seeds.length} members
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

            <Pressable
              onPress={() => router.push("/(project)/invites")}
              className="bg-background-secondary-muted active:bg-border flex-row items-center justify-between px-4 py-3"
            >
              <View className="flex-row items-center gap-3">
                <View className="flex h-6 w-6 items-center justify-center">
                  <Icon
                    name="mail"
                    size={21}
                    color={isDark ? "#ffffff" : "#000000"}
                  />
                </View>
                <View>
                  <Text className="text-foreground text-lg font-medium">
                    Invites
                  </Text>
                  <Text className="text-foreground-secondary text-sm">
                    Track sent invites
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

            <Pressable
              onPress={() => {
                if (!data?.member.is_owner) return;
                router.push("/(project)/add-members");
              }}
              className={`bg-background-secondary-muted flex-row items-center justify-between px-4 py-3 ${
                data?.member.is_owner ? "active:bg-border" : ""
              } ${data?.member.is_owner ? "opacity-100" : "opacity-35"} `}
            >
              <View className="flex-row items-center gap-3">
                <View className="flex h-6 w-6 items-center justify-center">
                  <Icon
                    name="plus"
                    size={21}
                    color={isDark ? "#ffffff" : "#000000"}
                  />
                </View>
                <View>
                  <Text className="text-foreground text-lg font-medium">
                    Add Members
                  </Text>
                  <Text className="text-foreground-secondary text-sm">
                    Invite to anohter user to join project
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
          </View>
        </View>

        <View className="gap-2">
          <Text className="text-foreground-secondary text-sm font-semibold">
            DANGER ZONE
          </Text>
          <View className="bg-border gap-px overflow-hidden rounded-3xl">
            <Pressable
              onPress={() => addMemberSheetRef.current?.present()}
              className="bg-background-secondary-muted active:bg-border flex-row items-center justify-between px-4 py-3"
            >
              <View className="flex-row items-center gap-3">
                <View className="flex h-6 w-6 items-center justify-center">
                  {data?.member.is_archive_project ? (
                    <Icon
                      name="restore"
                      size={20}
                      color={isDark ? "#ffffff" : "#000000"}
                    />
                  ) : (
                    <Icon
                      name="archive"
                      size={20}
                      color={isDark ? "#ffffff" : "#000000"}
                    />
                  )}
                </View>
                <View>
                  <Text className="text-foreground text-lg font-medium">
                    {data?.member.is_archive_project ? "Unarchive" : "Archive"}{" "}
                    project
                  </Text>
                  <Text className="text-foreground-secondary text-sm">
                    {data?.member.is_archive_project
                      ? "Show it in your project list again"
                      : "Hide it, keep all data"}
                  </Text>
                </View>
              </View>
            </Pressable>
            <Pressable
              onPress={() => leaveProjectSheetRef.current?.present()}
              className="bg-background-secondary-muted active:bg-border flex-row items-center justify-between px-4 py-3"
            >
              <View className="flex-row items-center gap-3">
                <View className="flex h-6 w-6 items-center justify-center">
                  {data?.member.is_owner ? (
                    <Icon
                      name="trash"
                      size={21}
                      color={isDark ? "#a72d27" : "#d93025"}
                    />
                  ) : (
                    <Icon
                      name="logout"
                      size={21}
                      color={isDark ? "#a72d27" : "#d93025"}
                    />
                  )}
                </View>
                <View>
                  <Text className="text-error text-lg font-medium">
                    {data?.member.is_owner ? "Delete project" : "Leave project"}
                  </Text>
                  <Text className="text-foreground-secondary text-sm">
                    {data?.member.is_owner
                      ? "This is for admin"
                      : "You will lose to access chat and tasks"}
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>
        </View>
      </View>

      <PinProjectSheet sheetRef={pinProjectSheetRef} />
      <ProjectDangerSheet sheetRef={leaveProjectSheetRef} />
      <ArchiveProjectSheet sheetRef={addMemberSheetRef} />
    </>
  );
};

export default Setting;
