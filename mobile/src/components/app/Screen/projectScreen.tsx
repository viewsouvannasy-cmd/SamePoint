import { Stack } from "expo-router";

import { normalOptionHeader } from "@/utils/stack-option";

import { ProjectHeader } from "../project/[p_id]/ProjectHeader";
import { ProjectHeaderSub } from "../project/[p_id]/ProjectHeaderSub";

export function renderProjectScreen(isDark: boolean) {
  return [
    <Stack.Screen
      key="create-project"
      name="(project)/create-project"
      options={normalOptionHeader(isDark, { title: "Create project" })}
    />,

    <Stack.Screen
      key="p_id"
      name="(project)/[p_id]"
      options={normalOptionHeader(isDark, {
        headerTitle: () => <ProjectHeader />,
      })}
    />,

    <Stack.Screen
      key="general"
      name="(project)/general"
      options={normalOptionHeader(isDark, {
        headerTitle: () => <ProjectHeaderSub title="General" />,
      })}
    />,

    <Stack.Screen
      key="add-members"
      name="(project)/add-members"
      options={normalOptionHeader(isDark, {
        headerTitle: () => <ProjectHeaderSub title="Add members" />,
      })}
    />,

    <Stack.Screen
      key="members"
      name="(project)/(members)"
      options={normalOptionHeader(isDark, {
        headerTitle: () => <ProjectHeaderSub title="Members & roles" />,
      })}
    />,

    <Stack.Screen
      key="m_id"
      name="(project)/(members)/[m_id]"
      options={normalOptionHeader(isDark, {
        headerTitle: () => <ProjectHeaderSub title="Member" />,
      })}
    />,

    <Stack.Screen
      key="invites"
      name="(project)/invites"
      options={normalOptionHeader(isDark, {
        headerTitle: () => <ProjectHeaderSub title="Invites" />,
      })}
    />,
  ];
}
