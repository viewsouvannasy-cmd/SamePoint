import {
  View,
  useWindowDimensions,
  Platform,
  ScrollViewProps,
  ScrollView,
  Text,
  useColorScheme,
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
import { UserProfile } from "@/components/avatar/UserProfile";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

// api
import { useGetProjectChats } from "@/api/project/project";

// type
import type { ProjectChats } from "@/types/data";
import type { SocketEvent } from "@/types/response";

import { socket } from "@/app/_layout";
import LoadingDots from "@/components/load-state/LoadingDots";

const Index = () => {
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === "dark";

  const [isTyping, setIsTyping] = useState(false);

  const { data: currentMember } = useCurrentMember();

  const { data } = useGetProjectChats(currentMember?.project.p_id);
  const chatsData = data?.data;

  const [localChats, setLocalChats] = useState<ProjectChats[]>();

  const reversedChats: ProjectChats[] = useMemo(() => {
    if (!Array.isArray(chatsData)) return [];
    return [...chatsData, ...(localChats ? localChats : [])].reverse();
  }, [chatsData, localChats]);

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
      const message = JSON.parse(event.data) as SocketEvent;

      if (message.data.m_id === currentMember?.member.m_id) {
        return;
      }

      if (message.type === "message") {
        const data = message.data as ProjectChats;
        setLocalChats((prev) => [...(prev ?? []), data]);
        return;
      }

      if (message.type === "typing") {
        setIsTyping(true);
        setTimeout(() => setIsTyping(false), 2000);
      }
    };

    socket.addEventListener("message", handleMessage);

    return () => socket?.removeEventListener("message", handleMessage);
  }, [currentMember]);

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
          ListHeaderComponent={
            isTyping ? (
              <View
                className="flex-row items-end gap-3"
                style={{ marginTop: 10 }}
              >
                <View className="h-[28px] w-[28px]">
                  <UserProfile
                    avatar_seed="sdf"
                    url={null}
                    size={28}
                    ring={false}
                  />
                </View>
                <View className="max-w-[80%] gap-1">
                  <Text className="text-foreground-secondary text-sm font-medium">
                    View
                  </Text>
                  <View className="bg-background-muted w-full rounded-t-2xl rounded-br-2xl rounded-bl-md px-3.5 py-3">
                    <LoadingDots
                      size={5}
                      color={isDark ? "#b5b5b5" : "#525252"}
                    />
                  </View>
                </View>
              </View>
            ) : (
              <></>
            )
          }
        />
      </View>

      <KeyboardStickyView
        offset={{
          closed: 0,
          opened: keyboardOffset,
        }}
      >
        <ChatInput setLocalChats={setLocalChats} />
      </KeyboardStickyView>
    </View>
  );
};

export default Index;
