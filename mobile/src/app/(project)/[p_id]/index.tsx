import {
  View,
  TextInput,
  useColorScheme,
  Pressable,
  LayoutChangeEvent,
  useWindowDimensions,
  Platform,
} from "react-native";
import { ComponentRef, useEffect, useRef, useState } from "react";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// components
import Icon from "@/components/icon/Icon";

import { socket } from "@/app/_layout";

const Index = () => {
  const isDark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();

  const [inputMessge, setInputMessage] = useState("");

  const { height: windowHeight } = useWindowDimensions();
  const [containerBottom, setContainerBottom] = useState(0);

  // this is use to get heighting that native tab bar take for android
  // to refute padding like keyboard open
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    containerRef.current?.measureInWindow((_x, y, _w, h) => {
      setContainerBottom(Math.max(0, windowHeight - (y + h)));
    });
  };

  useEffect(() => {
    if (!socket) return;
    const handleMessage = (event: MessageEvent) => {
      console.log(event.data);
    };

    socket.addEventListener("message", handleMessage);

    return () => socket?.removeEventListener("message", handleMessage);
  }, []);

  return (
    <View
      ref={containerRef}
      className="bg-background flex-1"
      style={{ paddingBottom: insets.bottom }}
      onLayout={onLayout}
    >
      <View className="flex-1 p-4"></View>

      <KeyboardStickyView
        offset={{
          closed: 0,
          opened: Platform.OS === "ios" ? insets.bottom : containerBottom,
        }}
      >
        <View className="flex-row items-center gap-4 p-4">
          <TextInput
            className="bg-background-muted text-foreground h-14 flex-1 rounded-full border border-transparent focus:border-blue-500"
            style={{ paddingLeft: 18, paddingRight: 18 }}
            placeholder="Message"
            placeholderTextColor="rgb(120,120,120)"
            onChangeText={setInputMessage}
            value={inputMessge}
          />

          <Pressable
            className={`h-14 w-14 rotate-180 items-center justify-center rounded-full border bg-blue-500 transition-colors duration-200 ${isDark ? "border-blue-400" : "border-blue-600"} ${inputMessge.length === 0 ? "opacity-70" : ""} `}
          >
            <Icon name="arrow" color="white" />
          </Pressable>
        </View>
      </KeyboardStickyView>
    </View>
  );
};

export default Index;
