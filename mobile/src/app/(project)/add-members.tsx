import {
  View,
  Text,
  TextInput,
  useColorScheme,
  Pressable,
  Alert,
} from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";

// components
import Icon from "@/components/icon/Icon";
import SipnnerLoad from "@/components/load-state/SipnnerLoad";
import LoadingDots from "@/components/load-state/LoadingDots";
import { UserProfile } from "@/components/avatar/UserProfile";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

// api
import {
  useSearchUserToJoinProject,
  useSendInvitation,
} from "@/api/project/project";

const AddMembers = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const [selectUser, setSelectUser] = useState<{
    user_id: number;
    user_name: string;
    avatar_seed: string;
    profile_url: string | null;
  } | null>(null);

  const [inputSearch, setInputSearch] = useState("");
  const [inputRole, setInputRole] = useState("");

  const { data } = useCurrentMember();

  const [isSuccess, setIsSuccess] = useState(false);

  const { data: searchData, isFetching } = useSearchUserToJoinProject(
    data?.project.p_id,
    inputSearch,
  );

  const { mutate, isPending } = useSendInvitation();

  const isLoading = inputSearch.length > 0 && isFetching;

  const handleSendInvitation = () => {
    if (!selectUser || inputRole.length === 0 || !data) return;
    mutate(
      {
        p_id: data?.project.p_id,
        position: inputRole,
        to_user_id: selectUser.user_id,
      },
      {
        onSuccess: () => {
          setIsSuccess(true);
          setTimeout(() => {
            setIsSuccess(false);
            setInputRole("");
            setSelectUser(null);
          }, 2000);
        },
        onError: () => {
          Alert.alert(
            `You already have send invite to ${selectUser.user_name}`,
          );
          setSelectUser(null);
        },
      },
    );
  };

  return (
    <View
      style={{ paddingBottom: insets.bottom }}
      className="bg-background flex-1 justify-between px-5 pt-5"
    >
      <View className="gap-5">
        <View className="gap-2">
          <Text className="text-foreground-secondary text-sm font-semibold">
            FIND A PERSON
          </Text>

          {!selectUser ? (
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
                placeholder="Search by username"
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
          ) : (
            <View className="bg-background-muted flex-row items-center justify-between gap-2 rounded-3xl p-4">
              <View className="min-w-0 flex-1 flex-row items-center gap-3">
                <UserProfile
                  avatar_seed={selectUser.avatar_seed}
                  url={selectUser.profile_url}
                  size={44}
                />
                <Text
                  className="text-foreground flex-1 text-2xl font-semibold"
                  ellipsizeMode="tail"
                  numberOfLines={1}
                >
                  {selectUser.user_name}
                </Text>
              </View>

              <Pressable
                onPress={() => {
                  setSelectUser(null);
                  setIsSuccess(false);
                }}
                className="bg-border-strong-muted h-8 w-8 rotate-45 items-center justify-center rounded-full stroke-0"
              >
                <Icon
                  name="plus"
                  size={18}
                  color={isDark ? "#b5b5b5" : "#525252"}
                />
              </Pressable>
            </View>
          )}

          {isLoading ? (
            <View className="mt-3 items-center">
              <SipnnerLoad color={isDark ? "white" : "black"} />
            </View>
          ) : searchData?.data.length !== 0 ? (
            <View className="max-h-80 overflow-hidden rounded-3xl">
              <Animated.FlatList
                data={searchData?.data}
                keyExtractor={(_, index) => String(index)}
                contentContainerClassName="gap-0.5"
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setSelectUser({ ...item });
                      setInputSearch("");
                    }}
                    className="bg-background-muted flex-row items-center justify-between p-4 active:opacity-70"
                  >
                    <View className="flex-row items-center gap-3">
                      <UserProfile
                        avatar_seed={item.avatar_seed}
                        url={item.profile_url}
                        size={35}
                        ring={false}
                      />
                      <Text className="text-foreground text-lg font-medium">
                        {item.user_name}
                      </Text>
                    </View>
                  </Pressable>
                )}
              />
            </View>
          ) : (
            <View
              className={`items-center ${inputSearch.length > 0 && "mt-3"}`}
            >
              {inputSearch.length > 0 && !isLoading && (
                <Text className="text-foreground">Not found user</Text>
              )}
            </View>
          )}
        </View>

        <View className={`gap-2 ${!selectUser ? "opacity-45" : "opacity-100"}`}>
          <Text className="text-foreground-secondary text-sm font-semibold">
            ROLE
          </Text>
          <TextInput
            placeholder="Defind the role"
            className="bg-background-muted text-foreground rounded-xl border border-transparent focus:border-blue-500"
            placeholderTextColor="rgb(120,120,120)"
            maxLength={100}
            style={{
              paddingTop: 14,
              paddingBottom: 14,
              paddingLeft: 14,
              paddingRight: 50,
            }}
            readOnly={!selectUser}
            onChangeText={setInputRole}
            value={inputRole}
          />
        </View>
      </View>

      {!isSuccess ? (
        <Pressable
          onPress={() => handleSendInvitation()}
          disabled={isPending}
          className={`bg-background-inverse mb-4 h-14 flex-row items-center justify-center-safe gap-2 rounded-full px-5 ${
            selectUser && inputRole.length > 0 && !isPending
              ? "opacity-100"
              : "opacity-45"
          } ${isPending ? "opacity-75" : "active:opacity-75"}`}
        >
          {!isPending ? (
            <Text
              className="text-foreground-inverse font-semibold"
              ellipsizeMode="tail"
              numberOfLines={1}
            >
              Send invite to {selectUser?.user_name}
            </Text>
          ) : (
            <LoadingDots
              count={4}
              size={6}
              spacing={4}
              color={isDark ? "#000" : "#fff"}
              variant="fade"
            />
          )}
        </Pressable>
      ) : (
        <View className="mb-4 h-14 flex-row items-center justify-center-safe gap-2">
          <Icon
            name="tick"
            color={isDark ? "#fff" : "#000"}
            size={20}
            strokeWidth={2}
          />
          <Text className="text-foreground text-xl font-semibold">Success</Text>
        </View>
      )}
    </View>
  );
};

export default AddMembers;
