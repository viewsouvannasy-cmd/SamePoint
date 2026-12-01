// library
import { View, StatusBar, useColorScheme, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// components
import { Header } from "@/components/app/Header";
import Animated from "react-native-reanimated";

//  api
import { useGetInviteData } from "@/api/user/user";
import InboxItem from "@/components/app/inbox/InboxItem";

function Inbox() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const { data } = useGetInviteData();
  const inboxData = data?.data;

  return (
    <View
      style={{
        paddingTop: insets.top,
        paddingRight: insets.right,
        paddingLeft: insets.left,
      }}
      className="bg-background flex-1"
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <Header tab="inbox" />

      <View className="px-5 pb-4">
        <Text className="text-foreground-secondary">
          {inboxData?.length === 0
            ? "No invite."
            : "3 pending projects invites"}
        </Text>
      </View>

      <Animated.FlatList
        data={inboxData}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => String(item.inbox_id)}
        renderItem={({ item }) => <InboxItem item={item} />}
        contentInsetAdjustmentBehavior="automatic"
      />
    </View>
  );
}

export default Inbox;
