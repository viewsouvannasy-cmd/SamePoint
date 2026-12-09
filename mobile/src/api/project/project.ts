// library
import { useMutation, useQuery } from "@tanstack/react-query";

// func
import {
  archiveProject,
  createProject,
  deleteProject,
  getArchiveProject,
  getPorjectDetai,
  getProjectListData,
  searchArchiveProject,
  searchProject,
  searchUserToJoinProject,
  sendInvitation,
  updateProject,
} from "./project-func";

// config
import queryClient from "@/config/query-client";

// constants
import { PROJECT } from "@/constants/key-query";

// type
import { AxiosError } from "axios";
import type { CommonResponse, PostResError } from "@/types/response";

const useGetProjectListDate = () => {
  return useQuery({
    queryFn: () => getProjectListData(false),
    queryKey: PROJECT,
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

const useGetPorjectDetailPartHeader = (p_id: number) => {
  return useQuery({
    queryFn: () => getPorjectDetai(false, { p_id }),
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

const useSendInvitation = () => {
  return useMutation<
    void,
    AxiosError<CommonResponse>,
    { p_id: number; to_user_id: number; position: string }
  >({
    mutationFn: (variable) => sendInvitation(false, variable),
    onSuccess: (_, variable) => {
      queryClient.invalidateQueries({ queryKey: [...PROJECT, variable.p_id] });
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

export {
  useGetProjectListDate,
  useCreateProject,
  useSearchProject,
  useGetPorjectDetailPartHeader,
  useUpdateProject,
  useSearchUserToJoinProject,
  useSendInvitation,
  useGetProjectArchive,
  useSearchArchiveProject,
  useArchiveProject,
};
