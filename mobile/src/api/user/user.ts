// library
import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

// config
import queryClient from "@/config/query-client";

// func
import {
  acceptInvite,
  changeProfile,
  changeUserName,
  declineInvite,
  getInviteData,
  getUserData,
  getUserProfile,
  removeProfile,
} from "./user-func";

// key
import { PROJECT, USER } from "@/constants/key-query";

// type
import type { CommonResponse, PostResError } from "@/types/response";

export const useGetUserData = () => {
  return useQuery({
    queryFn: () => getUserData(false),
    queryKey: USER,
  });
};

export const useGetUserProfile = () => {
  return useQuery({
    queryFn: () => getUserProfile(false),
    queryKey: [...USER, "profile"],
  });
};

export const useChangeUserName = () => {
  return useMutation<void, AxiosError<PostResError>, { new_name: string }>({
    mutationFn: (variable) => changeUserName(false, variable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...USER] });
    },
  });
};

export const useGetInviteData = () => {
  return useQuery({
    queryFn: () => getInviteData(false),
    queryKey: [...USER, "inbox-invite"],
  });
};

export const useAcceptInvite = () => {
  return useMutation<
    void,
    AxiosError<CommonResponse>,
    { inbox_id: number; position: string }
  >({
    mutationFn: (variable) => acceptInvite(false, variable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT });
      queryClient.invalidateQueries({ queryKey: [...USER, "inbox-invite"] });
    },
  });
};

export const useDeclinedInvite = () => {
  return useMutation<void, AxiosError<CommonResponse>, { inbox_id: number }>({
    mutationFn: (variable) => declineInvite(false, variable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...USER, "inbox-invite"] });
    },
  });
};

export const useChangeProfile = () => {
  return useMutation<void, AxiosError<CommonResponse>, { new_profile: string }>(
    {
      mutationFn: (variable) => changeProfile(false, variable),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: PROJECT });
        queryClient.invalidateQueries({ queryKey: USER });
      },
    },
  );
};

export const useRemoveProfile = () => {
  return useMutation<void, AxiosError<CommonResponse>>({
    mutationFn: () => removeProfile(false),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT });
      queryClient.invalidateQueries({ queryKey: USER });
    },
  });
};
