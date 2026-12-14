import { Pressable, View, Text, useColorScheme, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";

// components
import Avatar from "@/components/avatar/Avatar";
import Icon from "@/components/icon/Icon";
import LoadingDots from "@/components/load-state/LoadingDots";

// api
import { useChangeProfile } from "@/api/user/user";

const EditProfile = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const [image, setImage] = useState<string | null>(null);

  const { mutate, isPending } = useChangeProfile();

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      aspect: [4, 4],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleChangeProfile = () => {
    if (!image) return;

    mutate({
      new_profile: image,
    });
  };

  return (
    <View
      style={{ paddingBottom: insets.bottom }}
      className="bg-background flex-1 justify-between px-5"
    >
      <View className="items-end">
        <Pressable className="bg-background-muted rounded-full px-5 py-3 active:opacity-70">
          <Text className="text-sm font-medium text-blue-500">
            Use default avatar
          </Text>
        </Pressable>
      </View>

      <View className="mb-40 flex-1 items-center justify-center">
        <Pressable onPress={pickImage} className="items-center gap-4">
          <View className="relative">
            {!image ? (
              <Avatar seed="sdf" size={160} dark={isDark} ring={false} />
            ) : (
              <Image
                source={{ uri: image }}
                className="border-border h-[160px] w-[160px] rounded-full border"
              />
            )}

            <Pressable
              onPress={pickImage}
              className="bg-background border-border active:bg-border absolute -right-1 -bottom-1 shrink-0 rounded-full border p-3"
            >
              <Icon name="camera" color={isDark ? "#fff" : "#000"} />
            </Pressable>
          </View>
          <Text className="text-blue-500">Change photo</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={handleChangeProfile}
        className={`bg-background-inverse mb-4 h-14 flex-row items-center justify-center-safe gap-2 rounded-full ${
          !image ? "opacity-70" : "active:opacity-75"
        } `}
      >
        {!isPending ? (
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
    </View>
  );
};

export default EditProfile;
