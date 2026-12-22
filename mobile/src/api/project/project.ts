// library
import { useMutation, useQuery } from "@tanstack/react-query";

// func
import {
  archiveProject,
  cancelProjectInvite,
  createProject,
  deleteProject,
  getArchiveProject,
  getProjectDetailAndCurrentMemberInfo,
  getProjectChats,
  getProjectInvitations,
  getProjectListData,
  getProjectListDataMore,
  searchArchiveProject,
  searchProject,
  searchUserToJoinProject,
  sendInvitation,
  switchPinProject,
  updateProject,
} from "./project-func";

// config
import queryClient from "@/config/query-client";

// constants
import { PROJECT } from "@/constants/key-query";

// type
import { AxiosError } from "axios";
import type {
  CommonResponse,
  PostResError,
  ProjectDataList,
} from "@/types/response";

const useGetProjectListDate = () => {
  return useQuery({
    queryFn: () => getProjectListData(false),
    queryKey: PROJECT,
  });
};

const useGetProjectListDataMore = () => {
  return useMutation<
    ProjectDataList,
    AxiosError<CommonResponse>,
    { start: number }
  >({
    mutationFn: (variable) => getProjectListDataMore(false, variable),
  });
};

export const useDeleteProject = () => {
  return useMutation<void, AxiosError<CommonResponse>, { p_id: number }>({
    mutationFn: (varialbe) => deleteProject(false, varialbe),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT });
    },
  });
};

const useSearchProject = (search: string) => {
  return useQuery({
    queryFn: () => searchProject(false, { search }),
    queryKey: [...PROJECT, search],
  });
};

const useCreateProject = () => {
  return useMutation<
    void,
    AxiosError<PostResError>,
    { project_name: string; describe: string }
  >({
    mutationFn: (variable) => createProject(false, variable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT });
    },
  });
};

const useGetProjectDetailAndCurrentMemberInfo = (p_id: number) => {
  return useQuery({
    queryFn: () => getProjectDetailAndCurrentMemberInfo(false, { p_id }),
    queryKey: [...PROJECT, p_id],
  });
};

const useUpdateProject = () => {
  return useMutation<
    void,
    AxiosError<PostResError>,
    { p_id: number; project_name: string; describe: string }
  >({
    mutationFn: (variable) => updateProject(false, variable),
    onSuccess: (_, variable) => {
      queryClient.invalidateQueries({ queryKey: [...PROJECT, variable.p_id] });
    },
  });
};

const useSearchUserToJoinProject = (
  p_id: number | undefined,
  search: string,
) => {
  return useQuery({
    queryFn: () => searchUserToJoinProject(false, { p_id, search }),
    queryKey: [...PROJECT, p_id, search],
  });
};

const useGetProjectInvitation = (p_id: number | undefined) => {
  return useQuery({
    queryFn: () => getProjectInvitations(false, { p_id }),
    queryKey: [p_id, "invitations"],
    enabled: p_id !== undefined,
  });
};

const useSendInvitation = () => {
  return useMutation<
    void,
    AxiosError<CommonResponse>,
    { p_id: number; to_user_id: number; position: string }
  >({
    mutationFn: (variable) => sendInvitation(false, variable),
    onSuccess: (_, variable) => {
      queryClient.invalidateQueries({
        queryKey: [variable.p_id, "invitations"],
      });
    },
  });
};

const useCancelProjectInvitation = () => {
  return useMutation<
    void,
    AxiosError<CommonResponse>,
    { p_id: number; inbox_id: number }
  >({
    mutationFn: (variable) => cancelProjectInvite(false, variable),
    onSuccess: (_, variable) => {
      queryClient.invalidateQueries({
        queryKey: [variable.p_id, "invitations"],
      });
    },
  });
};

const useGetProjectArchive = () => {
  return useQuery({
    queryFn: () => getArchiveProject(false),
    queryKey: [...PROJECT, "archive"],
  });
};

const useSearchArchiveProject = (search: string) => {
  return useQuery({
    queryFn: () => searchArchiveProject(false, { search }),
    queryKey: [...PROJECT, "archive", search],
  });
};

const useArchiveProject = () => {
  return useMutation<
    void,
    AxiosError<CommonResponse>,
    { p_id: number; archive: boolean }
  >({
    mutationFn: (variable) => archiveProject(false, variable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...PROJECT] });
      queryClient.invalidateQueries({ queryKey: [...PROJECT, "archive"] });
    },
  });
};

const usePinPorject = () => {
  return useMutation<
    void,
    AxiosError<CommonResponse>,
    { p_id: number; current_pin_status: boolean }
  >({
    mutationFn: (variable) => switchPinProject(false, variable),
    onSuccess: (_, variable) => {
      queryClient.invalidateQueries({ queryKey: [...PROJECT] });
      queryClient.invalidateQueries({ queryKey: [...PROJECT, variable.p_id] });
    },
  });
};

const useGetProjectChats = (p_id: number | undefined) => {
  return useQuery({
    queryFn: () => getProjectChats(false, { p_id }),
    queryKey: [...PROJECT, p_id, "chats"],
    enabled: p_id !== undefined,
  });
};

export {
  useGetProjectListDate,
  useGetProjectListDataMore,
  useCreateProject,
  useSearchProject,
  useGetProjectDetailAndCurrentMemberInfo,
  useUpdateProject,
  useSearchUserToJoinProject,
  useGetProjectInvitation,
  useCancelProjectInvitation,
  useSendInvitation,
  useGetProjectArchive,
  useSearchArchiveProject,
  useArchiveProject,
  usePinPorject,
  useGetProjectChats,
};
