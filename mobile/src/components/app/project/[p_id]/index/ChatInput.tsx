import { Dispatch, SetStateAction, useState } from "react";
import { Pressable, TextInput, useColorScheme, View } from "react-native";

// components
import Icon from "@/components/icon/Icon";
import { useCurrentMember } from "@/context/useCurrentMember";
import { ProjectChats } from "@/types/data";

// api
import { useMemberSendMessage } from "@/api/project/member/member";

import { socket } from "@/app/_layout";

interface ChatInputProps {
  setLocalChats: Dispatch<SetStateAction<ProjectChats[] | undefined>>;
}

export function ChatInput({ setLocalChats }: ChatInputProps) {
  const isDark = useColorScheme() === "dark";

  const [inputMessge, setInputMessage] = useState("");

  const { data: currentMember } = useCurrentMember();

  const { mutate } = useMemberSendMessage();

  const handleSendMessage = () => {
    if (!currentMember || inputMessge.trim().length === 0) return;

    setLocalChats((prev) => [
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
    mutate({
      p_id: currentMember.project.p_id,
      m_id: currentMember.member.m_id,
      content: inputMessge,
    });

    setInputMessage("");
  };

  function handleTyping(text: string) {
    setInputMessage(text);

    if (!socket || !currentMember) return;

    socket.send(
      JSON.stringify({
        type: "typing",
        roomId: `p_id:${currentMember?.project.p_id}`,
        data: {
          p_id: currentMember.project.p_id,
          m_id: currentMember.member.m_id,
          user_name: currentMember.member.user_name,
          avatar_seed: currentMember.member.avatar_seed,
          profile_url: currentMember.member.profile_url,
          position: currentMember.member.position,
        },
      }),
    );
  }

  return (
    <View className="bg-background flex-row items-end gap-2 px-4 pt-2 pb-2.5">
      <TextInput
        className="bg-background-muted text-foreground flex-1 rounded-4xl"
        multiline
        style={{
          paddingHorizontal: 18,
          paddingTop: 14,
          paddingBottom: 14,
          fontSize: 16,
          lineHeight: 20,
          minHeight: 48,
          maxHeight: 120,
        }}

        placeholder="Message"
        placeholderTextColor="rgb(120,120,120)"
        onChangeText={handleTyping}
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
