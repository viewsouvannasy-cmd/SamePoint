import { useMutation, useQuery } from "@tanstack/react-query";

// func
import {
  changeMemberPosition,
  deleteMember,
  getMemberDetail,
  getProjectMembers,
  leaveProject,
  memberSendMessage,
  searchMembers,
} from "./member-func";

// config
import queryClient from "@/config/query-client";

// constants
import { PROJECT } from "@/constants/key-query";

// type
import type { CommonResponse, PostResError } from "@/types/response";
import type { AxiosError } from "axios";

const useGetProjectMembers = (p_id: number | undefined) => {
  return useQuery({
    queryFn: () => getProjectMembers(false, { p_id }),
    queryKey: [p_id, "members"],
    enabled: p_id !== undefined,
  });
};

const useSearchMembers = (p_id: number | undefined, search: string) => {
  return useQuery({
    queryFn: () => searchMembers(false, { p_id, search }),
    queryKey: [p_id, "members", search],
    enabled: p_id !== undefined,
  });
};

const useLeaveProject = () => {
  return useMutation<void, AxiosError<CommonResponse>, { p_id: number }>({
    mutationFn: (variable) => leaveProject(false, variable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT });
    },
  });
};

const useGetMemberDetail = (
  p_id: number | undefined,
  m_id: number | undefined,
) => {
  return useQuery({
    queryFn: () => getMemberDetail(false, { p_id, m_id }),
    queryKey: [p_id, "members", m_id],
    enabled: p_id !== undefined && m_id !== undefined,
  });
};

const useChangeMemberPosition = () => {
  return useMutation<
    void,
    AxiosError<PostResError>,
    {
      p_id: number;
      m_id: number;
      new_position: string;
    }
  >({
    mutationFn: (variable) => changeMemberPosition(false, variable),
    onSuccess: (_, variable) => {
      queryClient.invalidateQueries({
        queryKey: [variable.p_id, "members"],
      });
      queryClient.invalidateQueries({
        queryKey: [variable.p_id, "members", variable.m_id],
      });
    },
  });
};

const useDeleteMember = () => {
  return useMutation<void, void, { p_id: number; m_id: number }>({
    mutationFn: (variable) => deleteMember(false, variable),
    onSuccess: (_, variable) => {
      queryClient.invalidateQueries({
        queryKey: [variable.p_id, "members"],
      });
    },
  });
};

const useMemberSendMessage = () => {
  return useMutation<
    void,
    AxiosError<CommonResponse>,
    { p_id: number; m_id: number; content: string }
  >({
    mutationFn: (variable) => memberSendMessage(false, variable),
  });
};

export {
  useLeaveProject,
  useGetProjectMembers,
  useSearchMembers,
  useGetMemberDetail,
  useChangeMemberPosition,
  useDeleteMember,
  useMemberSendMessage,
};
