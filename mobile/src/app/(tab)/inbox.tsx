// library
import {
  View,
  StatusBar,
  useColorScheme,
  Text,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated from "react-native-reanimated";

// components
import { Header } from "@/components/app/(tab)/Header";
import InboxItem from "@/components/app/(tab)/inbox/InboxItem";

//  api
import { useGetInviteData } from "@/api/user/user";

function Inbox() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const { data, refetch, isRefetching } = useGetInviteData();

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
            : `${inboxData?.filter((item) => item.status === "pending").length} pending projects invites`}
        </Text>
      </View>

      <Animated.FlatList
        data={inboxData}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => String(item.inbox_id)}
        renderItem={({ item }) => <InboxItem item={item} />}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            tintColor={isDark ? "#fff" : "#000"}
            colors={["#000"]}
          />
        }
      />
    </View>
  );
}

export default Inbox;
