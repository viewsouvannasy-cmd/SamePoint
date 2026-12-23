import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { Pressable, Text, View, useColorScheme, Platform } from "react-native";
import { RefObject, useCallback } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

// components
import Icon from "@/components/icon/Icon";
import LoadingDots from "@/components/load-state/LoadingDots";

// api
import { useDeleteProject } from "@/api/project/project";
import { useLeaveProject } from "@/api/project/member/member";

interface RemoveMemberSheetProps {
  sheetRef: RefObject<BottomSheetModal | null>;
}

export function ProjectDangerSheet({ sheetRef }: RemoveMemberSheetProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const { data } = useCurrentMember();

  const { mutate: deleteProject, isPending: isPendingDeleteProject } =
    useDeleteProject();
  const { mutate: leaveProject, isPending: isPendingLeaveProject } =
    useLeaveProject();

  const isPending = data?.member.is_owner
    ? isPendingDeleteProject
    : isPendingLeaveProject;

  function close() {
    sheetRef.current?.dismiss();
  }

  const handleDeleteProject = () => {
    if (!data) return;
    router.replace("/(tab)");
    deleteProject({
      p_id: data?.project.p_id,
    });
  };

  const handleLeaveProject = () => {
    if (!data) return;
    router.replace("/(tab)");
    leaveProject({
      p_id: data?.project.p_id,
    });
  };

  // backdrop sheet click to close the sheet
  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.6}
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      backdropComponent={renderBackdrop}
      enablePanDownToClose
      handleStyle={{
        paddingVertical: 20,
      }}
      backgroundStyle={{
        backgroundColor: isDark ? "#111" : "#fff",
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
      }}
      handleIndicatorStyle={{ backgroundColor: isDark ? "white" : "black" }}
    >
      <BottomSheetView
        style={{
          paddingBottom: insets.bottom + (Platform.OS === "ios" ? 0 : 24),
        }}
        className="bg-background gap-4 px-5"
      >
        <Text className="text-foreground text-[24px] font-semibold">
          {data?.member.is_owner ? "Delete" : "Leave"}{" "}
          <Text className="italic">&quot;</Text>
          {data?.project.project_name}
          <Text className="italic">&quot;</Text> ?
        </Text>
        <Text className="text-foreground-secondary text-lg">
          {data?.member.is_owner
            ? "All the data in the project will got remove and you are not be able to restore it."
            : "You are will not be able to access chats , tasks or receivec notification from thh this project."}
        </Text>
        <View className="gap-4">
          <Pressable
            onPress={
              data?.member.is_owner ? handleDeleteProject : handleLeaveProject
            }
            className="bg-error h-14 flex-row items-center justify-center gap-2 rounded-full active:opacity-75"
          >
            {isPending ? (
              <LoadingDots
                count={4}
                size={6}
                spacing={4}
                color="white"
                variant="fade"
              />
            ) : (
              <>
                {data?.member.is_owner ? (
                  <Icon
                    name="trash"
                    size={19}
                    color="white"
                    strokeWidth={2.5}
                  />
                ) : (
                  <Icon
                    name="logout"
                    size={19}
                    color="white"
                    strokeWidth={2.5}
                  />
                )}
                <Text className="text-[18px] font-semibold text-white">
                  Confirm
                </Text>
              </>
            )}
          </Pressable>
          <Pressable
            onPress={close}
            className="bg-background-muted h-14 flex-row items-center justify-center rounded-full active:opacity-75"
          >
            <Text className="text-foreground-secondary text-[18px] font-semibold">
              Cancel
            </Text>
          </Pressable>
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
}
