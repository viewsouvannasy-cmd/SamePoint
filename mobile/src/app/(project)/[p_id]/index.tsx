import {
  View,
  useWindowDimensions,
  Platform,
  ScrollViewProps,
  ScrollView,
} from "react-native";
import {
  ComponentRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
import { MessageItem } from "@/components/app/project/[p_id]/index/MessageItem";
import { ChatInput } from "@/components/app/project/[p_id]/index/ChatInput";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

// api
import { useGetProjectChats } from "@/api/project/project";

// type
import type { ProjectChats } from "@/types/data";

import { socket } from "@/app/_layout";

const Index = () => {
  const insets = useSafeAreaInsets();

  const { data: currentMember } = useCurrentMember();

  const { data } = useGetProjectChats(currentMember?.project.p_id);
  const chatsData = data?.data;

  const [localMessage, setLocalMessage] = useState<ProjectChats[]>();

  const reversedChats: ProjectChats[] = useMemo(() => {
    if (!Array.isArray(chatsData)) return [];
    return [...chatsData, ...(localMessage ? localMessage : [])].reverse();
  }, [chatsData, localMessage]);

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
  // this it use to lift body chats up when keyboard is open
  const renderScrollComponent = useCallback(
    (props: ScrollViewProps) => {
      if (reversedChats.length <= 5) return <ScrollView {...props} />;

      return (
        <KeyboardChatScrollView
          {...props}
          inverted
          offset={keyboardOffset}
          keyboardLiftBehavior="always"
        />
      );
    },

    [keyboardOffset, reversedChats],
  );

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
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "flex-end",
            padding: 16,
          }}
          showsVerticalScrollIndicator={false}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          renderScrollComponent={renderScrollComponent}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item, index }) => (
            <MessageItem
              item={item}
              older={reversedChats?.[index + 1]}
              newer={reversedChats?.[index - 1]}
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
        <ChatInput setLocalMessage={setLocalMessage} />
      </KeyboardStickyView>
    </View>
  );
};

export default Index;
