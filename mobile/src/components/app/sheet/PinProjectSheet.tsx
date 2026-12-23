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
import { usePinPorject } from "@/api/project/project";

interface RemoveMemberSheetProps {
  sheetRef: RefObject<BottomSheetModal | null>;
}

export function PinProjectSheet({ sheetRef }: RemoveMemberSheetProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const { data } = useCurrentMember();

  const { mutate, isPending } = usePinPorject();

  function closeSheet() {
    sheetRef.current?.dismiss();
  }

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

  const handlePinProject = () => {
    if (!data) return;

    mutate(
      {
        p_id: data.project.p_id,
        current_pin_status: data.member.is_pin,
      },
      { onSuccess: () => closeSheet() },
    );
  };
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
          {data?.member.is_pin ? "Unpin" : "Pin"}{" "}
          <Text className="italic">&quot;</Text>
          {data?.project.project_name}
          <Text className="italic">&quot;</Text> ?
        </Text>
        <Text className="text-foreground-secondary text-lg">
          <Text className="text-foreground-secondary text-lg">
            {data?.member.is_pin
              ? "This project will move back to its usnal place in your project list."
              : "This project will stay at the top of your project list. Only you will see this."}
          </Text>
        </Text>
        <View className="gap-4">
          <Pressable
            onPress={handlePinProject}
            disabled={isPending}
            className={`bg-background-inverse h-14 flex-row items-center justify-center gap-2 rounded-full ${
              isPending ? "opacity-70" : "active:opacity-75"
            }`}
          >
            {!isPending ? (
              <>
                <View className="mt-0.5">
                  {data?.member.is_pin ? (
                    <Icon
                      name="unpin"
                      size={19}
                      strokeWidth={2.2}
                      color={isDark ? "#000" : "#fff"}
                    />
                  ) : (
                    <Icon
                      name="pin"
                      size={19}
                      strokeWidth={2.2}
                      color={isDark ? "#000" : "#fff"}
                    />
                  )}
                </View>

                <Text className="text-foreground-inverse text-[18px] font-semibold">
                  {data?.member.is_pin ? "Unpin project" : "Pin project"}
                </Text>
              </>
            ) : (
              <LoadingDots
                count={4}
                size={6}
                spacing={4}
                color="white"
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
