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
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";

// components
import Icon from "@/components/icon/Icon";
import { MessageItem } from "@/components/app/project/[p_id]/index/MessageItem";

import { socket } from "@/app/_layout";

const chats = [
  {
    m_id: 12,
    user_name: "Mia",
    content: "Here's the first draft.",
    create_at: new Date("2026-12-18T16:20:00"),
  },
  {
    m_id: 48,
    user_name: "Me",
    content: "Thanks, reviewing tomorrow.",
    create_at: new Date("2026-12-18T16:25:00"),
  },
  {
    m_id: 12,
    user_name: "Mia",
    content: "Morning!",
    create_at: new Date("2026-12-19T09:00:00"),
  },

  // Mia: group of 3
  {
    m_id: 12,
    user_name: "Mia",
    content: "Morning! Did you see the new brief?",
    create_at: new Date("2026-12-20T09:41:00"),
  },
  {
    m_id: 12,
    user_name: "Mia",
    content: "Landing page copy is ready for review.",
    create_at: new Date("2026-12-20T09:41:30"),
  },
  {
    m_id: 12,
    user_name: "Mia",
    content: "Can you check the new logo before 3 PM?",
    create_at: new Date("2026-12-20T09:42:10"),
  },

  // Me (48): group of 2
  {
    m_id: 48,
    user_name: "Me",
    content: "Sure, I'll take a look now.",
    create_at: new Date("2026-12-20T09:45:00"),
  },
  {
    m_id: 48,
    user_name: "Me",
    content: "Should I leave comments in Figma or send them here?",
    create_at: new Date("2026-12-20T09:45:20"),
  },

  // Mia: single message
  {
    m_id: 12,
    user_name: "Mia",
    content: "Figma is perfect, thanks!",
    create_at: new Date("2026-12-20T09:47:00"),
  },

  // Another person joins: Noah
  {
    m_id: 31,
    user_name: "Noah",
    content: "I'll update the hero section too.",
    create_at: new Date("2026-12-20T09:50:00"),
  },
  {
    m_id: 31,
    user_name: "Noah",
    content: "Will push the changes by lunch.",
    create_at: new Date("2026-12-20T09:50:40"),
  },

  // Me: single message
  {
    m_id: 48,
    user_name: "Me",
    content: "Sounds good 👍",
    create_at: new Date("2026-12-20T09:52:00"),
  },

  // Gap of over 5 minutes, so Mia starts a new group
  {
    m_id: 12,
    user_name: "Mia",
    content: "Logo looks great on my end too.",
    create_at: new Date("2026-12-20T10:08:00"),
  },
  {
    m_id: 12,
    user_name: "Mia",
    content: "Let's ship it after your review.",
    create_at: new Date("2026-12-20T10:10:00"),
  },
];

const Index = () => {
  const isDark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();

  const [inputMessge, setInputMessage] = useState("");
  const contentHeight = useSharedValue(0);
  const layoutHeight = useSharedValue(0);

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

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
      contentHeight.value = event.contentSize.height;
      layoutHeight.value = event.layoutMeasurement.height;
    },
  });
  const shadowStyleTop = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, 50], [0, 1], Extrapolation.CLAMP),
  }));
  const shadowStyleBottom = useAnimatedStyle(() => {
    const distanceFromBottom =
      contentHeight.value - layoutHeight.value - scrollY.value;

    return {
      opacity: interpolate(
        distanceFromBottom,
        [0, 50], // ล่างสุด (0px) → 1, ห่างเกิน 50px → 0
        [0, 1],
        Extrapolation.CLAMP,
      ),
    };
  });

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
      <View className="relative flex-1">
        {/* top shadow */}
        <Animated.View
          style={shadowStyleTop}
          className="from-background absolute top-0 z-10 h-8 w-full rounded-b-full bg-linear-to-b to-transparent"
        />
        <Animated.FlatList
          data={chats}
          keyExtractor={(_, index) => String(index)}
          className="flex-1"
          contentContainerClassName="p-4"
          showsVerticalScrollIndicator={false}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          renderItem={({ item, index }) => (
            <MessageItem chats={chats} item={item} index={index} />
          )}
        />
        {/* bottom shadow */}
        <Animated.View
          style={shadowStyleBottom}
          className="from-background absolute bottom-0 z-10 h-8 w-full rounded-t-full bg-linear-to-t from-10% to-transparent"
        />
      </View>

      <KeyboardStickyView
        offset={{
          closed: 0,
          opened: Platform.OS === "ios" ? insets.bottom : containerBottom,
        }}
      >
        <View className="bg-background flex-row items-center gap-2 px-4 pt-2 pb-2">
          <TextInput
            className="bg-background-muted text-foreground h-12 flex-1 rounded-full"
            style={{ paddingLeft: 18, paddingRight: 18 }}
            placeholder="Message"
            placeholderTextColor="rgb(120,120,120)"
            onChangeText={setInputMessage}
            value={inputMessge}
          />

          <Pressable
            className={`h-12 w-12 rotate-180 items-center justify-center rounded-full border bg-blue-500 transition-colors duration-200 ${
              isDark ? "border-blue-400" : "border-blue-600"
            } ${inputMessge.length === 0 ? "opacity-65" : ""} `}
          >
            <Icon name="arrow" color="white" />
          </Pressable>
        </View>
      </KeyboardStickyView>
    </View>
  );
};

export default Index;
