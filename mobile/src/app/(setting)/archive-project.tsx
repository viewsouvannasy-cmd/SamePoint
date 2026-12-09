import { TextInput, View, useColorScheme, Text } from "react-native";
import Animated, {
  clamp,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useState } from "react";

// components
import Icon from "@/components/icon/Icon";
import ProjectArchiveItem from "@/components/app/setting/ProjectArchiveItem";

// api
import {
  useGetProjectArchive,
  useSearchArchiveProject,
} from "@/api/project/project";
import SipnnerLoad from "@/components/load-state/SipnnerLoad";

const SEARCH_HRIGHT = 60;

const ArchiveProject = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [inputSearch, setInputSearch] = useState("");

  const { data } = useGetProjectArchive();
  const { data: searchData, isFetching } = useSearchArchiveProject(inputSearch);

  const isLoading = inputSearch.length > 0 && isFetching;

  // make search bar disappear when scroll dup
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

  return (
    <View className="bg-background flex-1">
      <View className="mt-2.5 flex-1 overflow-hidden px-4">
        <Animated.View
          className="bg-background px-4"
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

        {isLoading ? (
          <View className="mt-[61px] items-center">
            <SipnnerLoad color={isDark ? "#fff" : "#000"} />
          </View>
        ) : inputSearch.length === 0 ? (
          <Animated.FlatList
            data={data?.data}
            showsVerticalScrollIndicator={false}
            contentContainerClassName="gap-5 grow mt-[61px] "
            keyExtractor={(item) => String(item.p_id)}
            ListFooterComponent={<View className="mb-25" />}
            renderItem={({ item }) => <ProjectArchiveItem item={item} />}
            scrollEventThrottle={16}
            onScroll={onScroll}
          />
        ) : searchData?.data.length !== 0 ? (
          <Animated.FlatList
            data={searchData?.data}
            showsVerticalScrollIndicator={false}
            contentContainerClassName="gap-5 grow mt-[61px]"
            ListFooterComponent={<View className="mb-25"></View>}
            keyExtractor={(item) => String(item.p_id)}
            renderItem={({ item }) => <ProjectArchiveItem item={item} />}
            scrollEventThrottle={16}
            onScroll={onScroll}
          />
        ) : (
          <View className="mt-[61px] items-center">
            <Text className="text-foreground">Not found projects</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default ArchiveProject;
