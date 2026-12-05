import {
  View,
  Text,
  TextInput,
  useColorScheme,
  RefreshControl,
} from "react-native";
import { useState } from "react";
import Animated from "react-native-reanimated";

// components
import Icon from "@/components/icon/Icon";
import { MemberItem } from "@/components/app/project/member/MemberItem";

// context
import { useCurrentProjectDataHeader } from "@/context/currentProjectDataHeader";

// api
import {
  useGetProjectMembers,
  useSearchMembers,
} from "@/api/project/member/member";
import SipnnerLoad from "@/components/load-state/SipnnerLoad";

const Members = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [inputSearch, setInputSearch] = useState("");

  const { data } = useCurrentProjectDataHeader();

  const {
    data: membersData,
    refetch,
    isRefetching,
  } = useGetProjectMembers(data?.p_id);

  const { data: searchData, isLoading } = useSearchMembers(
    data?.p_id,
    inputSearch,
  );

  return (
    <View className="bg-background flex-1 gap-5 p-5">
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
          placeholder="Search by username or role"
          className="text-foreground bg-background-muted rounded-full border border-transparent focus:border-blue-500"
          placeholderTextColor="rgb(120,120,120)"
          maxLength={30}
          style={{
            paddingTop: 14,
            paddingBottom: 14,
            paddingLeft: 40,
            paddingRight: 50,
          }}
          onChangeText={setInputSearch}
          value={inputSearch}
        />
      </View>
      <View className="flex-1 gap-2">
        <Text className="text-foreground-secondary text-sm font-semibold">
          {membersData?.data.length} MEMBERS
        </Text>

        <View className="flex-1 overflow-hidden rounded-3xl">
          {!isLoading ? (
            inputSearch.length === 0 ? (
              <Animated.FlatList
                data={membersData?.data}
                keyExtractor={(item) => String(item.m_id)}
                contentContainerClassName=" bg-border gap-px overflow-hidden rounded-3xl"
                renderItem={({ item }) => <MemberItem item={item} />}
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
            ) : searchData?.data.length !== 0 ? (
              <Animated.FlatList
                data={searchData?.data}
                keyExtractor={(item) => String(item.m_id)}
                contentContainerClassName=" bg-border gap-px overflow-hidden rounded-3xl"
                renderItem={({ item }) => <MemberItem item={item} />}
              />
            ) : (
              <View className="mt-2 items-center">
                <Text className="text-foreground">No user found</Text>
              </View>
            )
          ) : (
            <View className="mt-2 items-center">
              <SipnnerLoad color={isDark ? "#ffffff" : "#000000"} />
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default Members;
