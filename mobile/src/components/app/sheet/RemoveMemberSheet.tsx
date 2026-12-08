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

interface RemoveMemberSheetProps {
  sheetRef: RefObject<BottomSheetModal | null>;
}

export function RemoveMemberSheet({ sheetRef }: RemoveMemberSheetProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const { data } = useCurrentMember();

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
          Archive <Text className="italic">&quot;</Text>
          {data?.project_name}
          <Text className="italic">&quot;</Text> ?
        </Text>
        <Text className="text-foreground-secondary text-lg">
          This project will hide from your project list, it will store at in
          your archive project store, you cna move it back letter.
        </Text>
        <View className="gap-4">
          <Pressable className="bg-background-inverse h-14 flex-row items-center justify-center gap-2 rounded-full">
            <Icon
              name="archive"
              size={20}
              strokeWidth={2.2}
              color={isDark ? "#000" : "#fff"}
            />
            <Text className="text-foreground-inverse text-[18px] font-semibold">
              Archive
            </Text>
          </Pressable>
          <Pressable
            onPress={() => sheetRef.current?.dismiss()}
            className="bg-background-muted h-14 flex-row items-center justify-center rounded-full"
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
