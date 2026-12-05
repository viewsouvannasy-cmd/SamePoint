import { useMutation, useQuery } from "@tanstack/react-query";

// func
import { getProjectMembers, leaveProject, searchMembers } from "./member-func";

// config
import queryClient from "@/config/query-client";

// constants
import { PROJECT } from "@/constants/key-query";

// type
import type { CommonResponse } from "@/types/response";
import type { AxiosError } from "axios";

const useGetProjectMembers = (p_id: number | undefined) => {
  return useQuery({
    queryFn: () => getProjectMembers(false, { p_id }),
    queryKey: [...PROJECT, p_id, "members"],
    enabled: p_id !== undefined,
  });
};

const useSearchMembers = (p_id: number | undefined, search: string) => {
  return useQuery({
    queryFn: () => searchMembers(false, { p_id, search }),
    queryKey: [...PROJECT, p_id, "members", search],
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

export { useLeaveProject, useGetProjectMembers, useSearchMembers };
