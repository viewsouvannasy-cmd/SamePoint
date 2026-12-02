// library
import { useMutation, useQuery } from "@tanstack/react-query";

// func
import {
  createProject,
  getPorjectDetai,
  getProjectListData,
  searchProject,
} from "./project-func";

// config
import queryClient from "@/config/query-client";

// constants
import { PROJECT } from "@/constants/key-query";

// type
import type { AxiosError } from "axios";
import type { PostResError } from "@/types/response";

const useGetProjectListDate = () => {
  return useQuery({
    queryFn: () => getProjectListData(false),
    queryKey: PROJECT,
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

export {
  useGetProjectListDate,
  useCreateProject,
  useSearchProject,
  useGetPorjectDetailPartHeader,
};
