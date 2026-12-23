import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { Pressable, Text, View, useColorScheme, Platform } from "react-native";
import { RefObject, useCallback } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

// components
import Icon from "@/components/icon/Icon";
import LoadingDots from "@/components/load-state/LoadingDots";

// api
import { useArchiveProject } from "@/api/project/project";

interface RemoveMemberSheetProps {
  sheetRef: RefObject<BottomSheetModal | null>;
}

export function ArchiveProjectSheet({ sheetRef }: RemoveMemberSheetProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const { data } = useCurrentMember();

  const { mutate, isPending } = useArchiveProject();

  function closeSheet() {
    sheetRef.current?.dismiss();
  }

  const handleArchiveProject = () => {
    if (!data) return;

    mutate(
      {
        p_id: data.project.p_id,
        archive: data.member.is_archive_project,
      },
      {
        onSuccess: () => {
          closeSheet();
        },
      },
    );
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
          {data?.member.is_archive_project ? "Unarchive" : "Archive"}{" "}
          <Text className="italic">&quot;</Text>
          {data?.project.project_name}
          <Text className="italic">&quot;</Text> ?
        </Text>
        <Text className="text-foreground-secondary text-lg">
          <Text className="text-foreground-secondary text-lg">
            {data?.member.is_archive_project
              ? "This project will be moved back to your project list."
              : "This project will be hidden from your project list. You can find it in your archive and restore it anytime."}
          </Text>
        </Text>
        <View className="gap-4">
          <Pressable
            onPress={handleArchiveProject}
            className="bg-background-inverse h-14 flex-row items-center justify-center gap-2 rounded-full active:opacity-75"
          >
            {!isPending ? (
              <>
                {data?.member.is_archive_project ? (
                  <Icon
                    name="restore"
                    size={19}
                    strokeWidth={2.2}
                    color={isDark ? "#000" : "#fff"}
                  />
                ) : (
                  <Icon
                    name="archive"
                    size={19}
                    strokeWidth={2.2}
                    color={isDark ? "#000" : "#fff"}
                  />
                )}

                <Text className="text-foreground-inverse text-[18px] font-semibold">
                  {data?.member.is_archive_project ? "Unarchive" : "Archive"}
                </Text>
              </>
            ) : (
              <LoadingDots
                count={4}
                size={6}
                spacing={4}
                color={colorScheme === "dark" ? "#000" : "#fff"}
                variant="fade"
              />
            )}
          </Pressable>
          <Pressable
            onPress={closeSheet}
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
