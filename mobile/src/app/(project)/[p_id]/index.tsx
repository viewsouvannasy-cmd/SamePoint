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
import type { SocketEvent, TypingMessage } from "@/types/response";

import { socket } from "@/app/_layout";
import LoadingDots from "@/components/load-state/LoadingDots";

const Index = () => {
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === "dark";

  const [typingMemebrs, setTypingMemebrs] =
    useState<Record<string, TypingMessage>>();
  const timersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());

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

  function removeTyping(memberId: string) {
    clearTimeout(timersRef.current.get(memberId));
    timersRef.current.delete(memberId);
    setTypingMemebrs((prev) => {
      const next = { ...prev };
      delete next[memberId];
      return next;
    });
  }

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

      const memberId = String(message.data.m_id);
      if (message.type === "typing") {
        setTypingMemebrs((prev) => ({
          ...prev,
          [memberId]: message.data,
        }));
        clearTimeout(timersRef.current.get(memberId));
        timersRef.current.set(
          memberId,
          setTimeout(() => removeTyping(memberId), 50000),
        );
      }

      if (message.type === "stop_typing") {
        return;
      }
    };

    socket.addEventListener("message", handleMessage);

    return () => socket?.removeEventListener("message", handleMessage);
  }, [currentMember]);

  useEffect(() => {
    const activeTimers = timersRef.current;

    return () => {
      activeTimers.forEach(clearTimeout);
      activeTimers.clear();
    };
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
          ListHeaderComponent={
            typingMemebrs && Object.values(typingMemebrs).length > 0 ? (
              <View className="mt-4 gap-2">
                {Object.values(typingMemebrs).map((item, index) => {
                  return (
                    <View key={index} className="flex-row items-end gap-3">
                      <View className="h-[28px] w-[28px]">
                        <UserProfile
                          avatar_seed={item.avatar_seed}
                          url={item.profile_url}
                          size={28}
                          ring={false}
                        />
                      </View>
                      <View className="max-w-[80%] gap-1">
                        <Text className="text-foreground-secondary text-sm font-medium">
                          {item.user_name} &#8226; {item.position}
                        </Text>
                        <View className="bg-background-muted self-start rounded-t-2xl rounded-br-2xl rounded-bl-md px-3.5 py-3">
                          <LoadingDots
                            size={5}
                            color={isDark ? "#b5b5b5" : "#525252"}
                          />
                        </View>
                      </View>
                    </View>
                  );
                })}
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
