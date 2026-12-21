import {
  View,
  TextInput,
  useColorScheme,
  Pressable,
  useWindowDimensions,
  Platform,
  ScrollViewProps,
} from "react-native";
import { ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import {
  KeyboardChatScrollView,
  KeyboardStickyView,
} from "react-native-keyboard-controller";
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

// context
import { useCurrentMember } from "@/context/useCurrentMember";

import { socket } from "@/app/_layout";

export interface Chats {
  mc_id: number;
  m_id: number;
  user_name: string;
  content: string;
  create_at: Date;
}

const chats: Chats[] = [
  {
    mc_id: 0,
    m_id: 12,
    user_name: "Mia",
    content: "Here's the first draft.",
    create_at: new Date("2025-12-18T16:20:00"),
  },
  {
    mc_id: 1,
    m_id: 12,
    user_name: "Mia",
    content: "Here's the first draft.",
    create_at: new Date("2026-12-18T16:20:00"),
  },
  {
    mc_id: 2,

    m_id: 48,
    user_name: "Me",
    content: "Thanks, reviewing tomorrow.",
    create_at: new Date("2026-12-18T16:25:00"),
  },
  {
    mc_id: 3,

    m_id: 12,
    user_name: "Mia",
    content: "Morning!",
    create_at: new Date("2026-12-19T09:00:00"),
  },

  // Mia: group of 3
  {
    mc_id: 4,
    m_id: 12,
    user_name: "Mia",
    content: "Morning! Did you see the new brief?",
    create_at: new Date("2026-12-20T09:41:00"),
  },
  {
    mc_id: 5,
    m_id: 12,
    user_name: "Mia",
    content: "Landing page copy is ready for review.",
    create_at: new Date("2026-12-20T09:41:30"),
  },
  {
    mc_id: 6,
    m_id: 12,
    user_name: "Mia",
    content: "Can you check the new logo before 3 PM?",
    create_at: new Date("2026-12-20T09:42:10"),
  },

  // Me (48): group of 2
  {
    mc_id: 7,
    m_id: 48,
    user_name: "Me",
    content: "Sure, I'll take a look now.",
    create_at: new Date("2026-12-20T09:45:00"),
  },
  {
    mc_id: 8,
    m_id: 48,
    user_name: "Me",
    content: "Should I leave comments in Figma or send them here?",
    create_at: new Date("2026-12-20T09:45:20"),
  },

  // Mia: single message
  {
    mc_id: 9,
    m_id: 12,
    user_name: "Mia",
    content: "Figma is perfect, thanks!",
    create_at: new Date("2026-12-20T09:47:00"),
  },

  // Another person joins: Noah
  {
    mc_id: 10,
    m_id: 31,
    user_name: "Noah",
    content: "I'll update the hero section too.",
    create_at: new Date("2026-12-20T09:50:00"),
  },
  {
    mc_id: 11,
    m_id: 31,
    user_name: "Noah",
    content: "Will push the changes by lunch.",
    create_at: new Date("2026-12-20T09:50:40"),
  },

  // Me: single message
  {
    mc_id: 12,
    m_id: 48,
    user_name: "Me",
    content: "Sounds good 👍",
    create_at: new Date("2026-12-20T09:52:00"),
  },

  // Gap of over 5 minutes, so Mia starts a new group
  {
    mc_id: 13,
    m_id: 12,
    user_name: "Mia",
    content: "Logo looks great on my end too.",
    create_at: new Date("2026-12-20T10:08:00"),
  },
  {
    mc_id: 14,
    m_id: 12,
    user_name: "Mia",
    content: "Let's ship it after your review.",
    create_at: new Date("2026-12-20T10:10:00"),
  },
  {
    mc_id: 15,
    m_id: 12,
    user_name: "Mia",
    content: "yo yo yo",
    create_at: new Date("2026-12-20T10:43:00"),
  },
];

const Index = () => {
  const isDark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();

  const { data: currentMember } = useCurrentMember();

  const [inputMessge, setInputMessage] = useState("");

  const [reversedChats, setReversedChats] = useState([...chats].reverse());

  const contentHeight = useSharedValue(0);
  const layoutHeight = useSharedValue(0);
  const { height: windowHeight } = useWindowDimensions();

  // this is use to get heighting that native tab bar take for android
  // to refute padding like keyboard open
  const [containerBottom, setContainerBottom] = useState(0);
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  const onLayout = () => {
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
  // visible when there are older messages above
  const shadowStyleTop = useAnimatedStyle(() => {
    const distanceFromTop =
      contentHeight.value - layoutHeight.value - scrollY.value;

    return {
      opacity: interpolate(
        distanceFromTop,
        [0, 50],
        [0, 1],
        Extrapolation.CLAMP,
      ),
    };
  });

  const keyboardOffset =
    Platform.OS === "ios" ? insets.bottom : containerBottom;

  const renderScrollComponent = useCallback(
    (props: ScrollViewProps) => (
      <KeyboardChatScrollView
        {...props}
        inverted
        offset={keyboardOffset}
        keyboardLiftBehavior="always"
      />
    ),
    [keyboardOffset],
  );

  const handleSendMessage = () => {
    if (!currentMember || inputMessge.length === 0) return;

    setReversedChats((prev) => [
      {
        mc_id: Date.now(), // temp id
        m_id: 10,
        user_name: "View",
        content: inputMessge,
        create_at: new Date(),
      },
      ...prev,
    ]);
    setInputMessage("");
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
      <View className="relative flex-1">
        {/* top shadow */}
        <Animated.View
          style={shadowStyleTop}
          className="from-background absolute top-0 z-10 h-8 w-full rounded-b-full bg-linear-to-b to-transparent"
        />
        <Animated.FlatList
          data={reversedChats}
          inverted
          keyExtractor={(item) => String(item.mc_id)}
          className="flex-1"
          contentContainerClassName="p-4"
          showsVerticalScrollIndicator={false}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          renderScrollComponent={renderScrollComponent}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item, index }) => (
            <MessageItem
              reversedChats={reversedChats}
              item={item}
              index={index}
            />
          )}
        />
      </View>

      <KeyboardStickyView
        offset={{
          closed: 0,
          opened: keyboardOffset,
        }}
      >
        <View className="bg-background flex-row items-center gap-2 px-4 pt-2 pb-2.5">
          <TextInput
            className="bg-background-muted text-foreground h-12 flex-1 rounded-full"
            style={{ paddingLeft: 18, paddingRight: 18 }}
            placeholder="Message"
            placeholderTextColor="rgb(120,120,120)"
            onChangeText={setInputMessage}
            value={inputMessge}
          />

          <Pressable
            onPress={handleSendMessage}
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
