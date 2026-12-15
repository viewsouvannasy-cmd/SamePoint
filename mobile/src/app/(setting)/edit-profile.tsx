import { Pressable, View, Text, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";
import { useLocalSearchParams } from "expo-router";

import * as ImagePicker from "expo-image-picker";

// components
import Icon from "@/components/icon/Icon";
import LoadingDots from "@/components/load-state/LoadingDots";
import { UserProfile } from "@/components/avatar/UserProfile";

// api
import { useChangeProfile, useRemoveProfile } from "@/api/user/user";

const EditProfile = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const { avatar_seed, profile_url } = useLocalSearchParams<{
    profile_url?: string;
    avatar_seed: string;
  }>();
  // this image this come from search params not current image that user pick
  const [fromImage, setFromImage] = useState<string | null | undefined>(
    profile_url,
  );

  const [isDone, setIsDone] = useState(false);
  // current image that user will change profiel to
  const [pickImage, setPickImage] = useState<string | null>(null);

  const { mutate: changeProfile, isPending: isPendingChangeProfile } =
    useChangeProfile();
  const { mutate: deleteProfile, isPending: isPendingDeleteProfile } =
    useRemoveProfile();

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      aspect: [4, 4],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setPickImage(result.assets[0].uri);
    }
  };

  const handleChangeProfile = () => {
    if (!pickImage) return;

    changeProfile(
      {
        new_profile: pickImage,
      },
      {
        onSuccess: () => {
          setIsDone(true);
          setTimeout(() => {
            setIsDone(false);
            setFromImage(pickImage);
            setPickImage(null);
          }, 2000);
        },
      },
    );
  };

  const handleRemoveProfile = () => {
    deleteProfile(undefined, { onSuccess: () => setFromImage(null) });
  };

  return (
    <View
      style={{ paddingBottom: insets.bottom }}
      className="bg-background flex-1 justify-between px-5"
    >
      <View className="mb-40 flex-1 items-center justify-center">
        <Pressable onPress={handlePickImage} className="items-center gap-4">
          <View className="relative">
            <UserProfile
              avatar_seed={avatar_seed}
              url={!pickImage ? fromImage : pickImage}
              size={160}
              ring={false}
            />
            <Pressable
              onPress={handlePickImage}
              className="bg-background border-border active:bg-border absolute -right-1 -bottom-1 shrink-0 rounded-full border p-3"
            >
              <Icon name="camera" color={isDark ? "#fff" : "#000"} />
            </Pressable>
          </View>
          <Text className="text-blue-500">Change photo</Text>
        </Pressable>
      </View>

      {fromImage && !pickImage ? (
        <Pressable
          onPress={handleRemoveProfile}
          disabled={isPendingDeleteProfile}
          className="bg-error-muted mb-4 h-14 flex-row items-center justify-center-safe gap-2 rounded-full"
        >
          {!isPendingDeleteProfile ? (
            <Text className="text-error text-lg font-semibold">
              Remove profile
            </Text>
          ) : (
            <LoadingDots
              count={4}
              size={6}
              spacing={4}
              color={colorScheme === "dark" ? "#a72d27" : "#d93025"}
              variant="fade"
            />
          )}
        </Pressable>
      ) : !isDone ? (
        <Pressable
          onPress={handleChangeProfile}
          disabled={isPendingChangeProfile}
          className={`bg-background-inverse mb-4 h-14 flex-row items-center justify-center-safe gap-2 rounded-full ${
            !pickImage && !isPendingChangeProfile
              ? "opacity-70"
              : "active:opacity-70"
          }`}
        >
          {!isPendingChangeProfile ? (
            <Text className="text-foreground-inverse text-lg font-semibold">
              Save changes
            </Text>
          ) : (
            <LoadingDots
              count={4}
              size={6}
              spacing={4}
              color={colorScheme === "dark" ? "#000" : "#fff"}
              variant="fade"
            />
          )}
        </Pressable>
      ) : (
        <View className="mb-4 h-14 flex-row items-center justify-center-safe gap-2">
          <Icon
            name="tick"
            color={colorScheme === "dark" ? "#fff" : "#000"}
            size={20}
            strokeWidth={2}
          />
          <Text className="text-foreground text-xl font-semibold">Success</Text>
        </View>
      )}
    </View>
  );
};

export default EditProfile;
