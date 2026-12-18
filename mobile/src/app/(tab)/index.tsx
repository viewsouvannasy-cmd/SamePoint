// library
import {
  View,
  StatusBar,
  useColorScheme,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  clamp,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useState } from "react";

// components
import Icon from "@/components/icon/Icon";

// main components
import { Header } from "@/components/app/(tab)/Header";
import { ProjectItem } from "@/components/app/(tab)/index/ProjectItem";

// api
import {
  useGetProjectListDataMore,
  useGetProjectListDate,
  useSearchProject,
} from "@/api/project/project";

const SEARCH_HRIGHT = 60;

function Project() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [inputSearch, setInputSearch] = useState("");

  // project data
  const { data, refetch, isRefetching } = useGetProjectListDate();
  const projectData = data?.data;

  // load more porject when user scrolling down
  const { mutate, isPending } = useGetProjectListDataMore();

  // new item loaded
  const [moreItems, setMoreItems] = useState<NonNullable<typeof projectData>>(
    [],
  );
  const [hasMore, setHasMore] = useState(true); // stop loading more icon when to have data to load

  const projectListData = [...(projectData ?? []), ...moreItems];

  const { data: searchData } = useSearchProject(inputSearch);

  // make search bar disappear when scroll up
  const translateY = useSharedValue(0);
  const lastY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      const y = Math.max(0, e.contentOffset.y);
      const diff = y - lastY.value;
      translateY.value = clamp(translateY.value - diff, -SEARCH_HRIGHT, 0);
      lastY.value = y;
    },
  });

  const searchStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: 1 + translateY.value / SEARCH_HRIGHT,
  }));

  const loadMore = () => {
    if (isPending || !hasMore || !data || projectListData?.length < 5) return;

    mutate(
      { start: projectListData.length + 1 },
      {
        onSuccess: (res) => {
          if (res.data.length === 0) {
            setHasMore(false);
            return;
          }

          if (!moreItems) {
            return;
          }
          setMoreItems((prev) => [...prev, ...res.data]);
        },
      },
    );
  };

  const onRefresh = () => {
    setMoreItems([]);
    setHasMore(true);
    refetch();
  };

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
      <Header tab="project" />

      <View className="mt-3 flex-1 overflow-hidden px-4">
        <Animated.View
          className="bg-background px-4 pt-0.75"
          style={[
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              zIndex: 10,
              height: SEARCH_HRIGHT,
            },
            searchStyle,
          ]}
        >
          <View className="justify-center">
            <View className="absolute z-100 h-10 w-10 items-center justify-center pl-2">
              <Icon
                name="search"
                size={20}
                strokeWidth={4}
                color="rgb(120,120,120)"
              />
            </View>
            <TextInput
              style={{
                color: isDark ? "#ffffff" : "#000000",
              }}
              onChangeText={setInputSearch}
              value={inputSearch}
              className="bg-background-muted rounded-full border border-transparent p-3.5 pl-11 focus:border-blue-500"
              placeholderTextColor="rgb(120,120,120)"
              placeholder="Search..."
            />
          </View>
        </Animated.View>

        {inputSearch.length === 0 ? (
          <Animated.FlatList
            data={projectListData}
            showsVerticalScrollIndicator={false}
            contentContainerClassName="gap-5 grow pt-[61px]"
            onEndReached={loadMore}
            ListFooterComponent={
              <View className="mb-40">
                {isPending && <ActivityIndicator />}
              </View>
            }
            keyExtractor={(_, index) => String(index)}
            renderItem={({ item }) => <ProjectItem item={item} />}
            scrollEventThrottle={16}
            onScroll={onScroll}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={onRefresh}
                progressViewOffset={50}
                tintColor={isDark ? "#fff" : "#000"}
                colors={["#000"]}
              />
            }
          />
        ) : (
          <Animated.FlatList
            data={searchData?.data}
            showsVerticalScrollIndicator={false}
            contentContainerClassName="gap-5 grow pt-[61px]"
            ListFooterComponent={<View className="mb-40"></View>}
            keyExtractor={(item) => String(item.p_id)}
            renderItem={({ item }) => <ProjectItem item={item} />}
            scrollEventThrottle={16}
            onScroll={onScroll}
          />
        )}
      </View>
    </View>
  );
}

export default Project;
