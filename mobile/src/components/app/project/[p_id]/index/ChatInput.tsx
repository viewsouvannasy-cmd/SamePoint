import { Dispatch, SetStateAction, useState } from "react";
import { Pressable, TextInput, useColorScheme, View } from "react-native";

// components
import Icon from "@/components/icon/Icon";
import { useCurrentMember } from "@/context/useCurrentMember";
import { ProjectChats } from "@/types/data";

interface ChatInputProps {
  setLocalMessage: Dispatch<SetStateAction<ProjectChats[] | undefined>>;
}

export function ChatInput({ setLocalMessage }: ChatInputProps) {
  const isDark = useColorScheme() === "dark";

  const [inputMessge, setInputMessage] = useState("");

  const { data: currentMember } = useCurrentMember();

  const handleSendMessage = () => {
    if (!currentMember || inputMessge.length === 0) return;

    setLocalMessage((prev) => [
      ...(prev ?? []),
      {
        mc_id: Date.now(), // temp id
        p_id: currentMember.project.p_id,
        m_id: currentMember.member.m_id,
        user_name: currentMember.member.user_name,
        avatar_seed: currentMember.member.avatar_seed,
        profile_url: currentMember.member.profile_url,
        position: currentMember.member.position,
        content: inputMessge,
        type: "user",
        create_at: new Date(),
      },
    ]);
    setInputMessage("");
  };

  return (
    <View className="bg-background flex-row items-center gap-2 px-4 pt-2 pb-2.5">
      <TextInput
        className="bg-background-muted text-foreground h-12 flex-1 rounded-full"
        style={{ paddingLeft: 18, paddingRight: 18 }}
        placeholder="Message"
        placeholderTextColor="rgb(120,120,120)"
        onChangeText={setInputMessage}
        value={inputMessge}
      />

      <Pressable
        onPress={handleSendMessage}
        className={`h-12 w-12 rotate-180 items-center justify-center rounded-full border bg-blue-500 transition-colors duration-200 ${
          isDark ? "border-blue-400" : "border-blue-600"
        } ${inputMessge.length === 0 ? "opacity-65" : ""} `}
      >
        <Icon name="arrow" color="white" />
      </Pressable>
    </View>
  );
}
