import { View, Image, useColorScheme } from "react-native";
import Avatar from "./Avatar";

interface UserProfileProps {
  avatar_seed: string;
  url: string | null | undefined;
  size?: number;
  ring?: boolean;
}

export function UserProfile({
  avatar_seed,
  url,
  size = 48,
  ring = true,
}: UserProfileProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View
      style={{
        height: size,
        width: size,
        borderWidth: ring ? 0.5 : 0,
        borderColor: "rgba(128,128,128,0.6)",
      }}
      className={`bg-border items-center justify-center overflow-hidden rounded-full`}
    >
      {url ? (
        <Image
          source={{ uri: url }}
          className="h-full w-full object-cover"
          resizeMode="cover"
        />
      ) : (
        <Avatar seed={avatar_seed} size={size} dark={isDark} ring={false} />
      )}
    </View>
  );
}
