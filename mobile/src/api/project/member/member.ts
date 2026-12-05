import { useMutation } from "@tanstack/react-query";

// func
import { leaveProject } from "./member-func";

// config
import queryClient from "@/config/query-client";

// constants
import { PROJECT } from "@/constants/key-query";

// type
import type { CommonResponse } from "@/types/response";
import type { AxiosError } from "axios";

const useLeaveProject = () => {
  return useMutation<void, AxiosError<CommonResponse>, { p_id: number }>({
    mutationFn: (variable) => leaveProject(false, variable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT });
    },
  });
};

export { useLeaveProject };
