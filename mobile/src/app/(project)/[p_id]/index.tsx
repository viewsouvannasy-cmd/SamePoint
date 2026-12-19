import { View, Text, TextInput, useColorScheme, Pressable } from "react-native";
import { useEffect } from "react";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { socket } from "@/app/_layout";

const Index = () => {
  const isDark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!socket) return;
    const handleMessage = (event: MessageEvent) => {
      console.log(event.data);
    };

    socket.addEventListener("message", handleMessage);

    return () => socket?.removeEventListener("message", handleMessage);
  }, []);

  console.log(insets.bottom);

  return (
    <View
      className="bg-background flex-1"
      style={{ paddingBottom: insets.bottom }}
    >
      <View className="flex-1 p-4"></View>

      <KeyboardStickyView offset={{ closed: 0, opened: insets.bottom }}>
        <View className="flex-row items-center gap-4 p-4">
          <TextInput
            className="bg-background-muted text-foreground h-14 flex-1 rounded-full"
            style={{ paddingLeft: 18, paddingRight: 18 }}
            placeholder="Message"
            placeholderTextColor="rgb(120,120,120)"
          />

          <Pressable className="h-14 w-14 rounded-full bg-blue-500"></Pressable>
        </View>
      </KeyboardStickyView>
    </View>
  );
};

export default Index;
