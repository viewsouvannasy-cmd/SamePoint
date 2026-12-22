// library
import axios, { isAxiosError } from "axios";

// utils
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";

// config
import { SERVER_HOST } from "@/config/env";

// type
import type {
  ProjectDataList,
  ResProjectArchive,
  ResProjectChats,
  ResProjectDetailAndCurrentMemberInfo,
  ResProjectInvitation,
  ResSearchUser,
} from "@/types/response";

const getProjectListData = async (
  isRetry = false,
): Promise<ProjectDataList> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.get<ProjectDataList>(
      `${SERVER_HOST}/api/v1/project`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      getProjectListData(true),
    );
  }
};

const getProjectListDataMore = async (
  isRetry = false,
  { start }: { start: number },
): Promise<ProjectDataList> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.post<ProjectDataList>(
      `${SERVER_HOST}/api/v1/project/more`,
      { start },
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      getProjectListDataMore(true, { start }),
    );
  }
};

const deleteProject = async (
  isRetry = false,
  { p_id }: { p_id: number },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.delete(`${SERVER_HOST}/api/v1/project/${p_id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      deleteProject(true, { p_id }),
    );
  }
};

const searchProject = async (
  isRetry = false,
  { search }: { search: string },
): Promise<ProjectDataList> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.post<ProjectDataList>(
      `${SERVER_HOST}/api/v1/project/search`,
      {
        search,
      },
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      searchProject(true, { search }),
    );
  }
};

const createProject = async (
  isRetry = false,
  { project_name, describe }: { project_name: string; describe: string },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.post(
      `${SERVER_HOST}/api/v1/project`,
      { project_name, describe },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      if (error.status === 400) {
        throw error;
      }
    }

    return await handleAccessTokenError(error, isRetry, () =>
      createProject(true, { project_name, describe }),
    );
  }
};

const updateProject = async (
  isRetry = false,
  {
    p_id,
    project_name,
    describe,
  }: { p_id: number; project_name: string; describe: string },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.put(
      `${SERVER_HOST}/api/v1/project/${p_id}`,
      { project_name, describe },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      if (error.status === 400) {
        throw error;
      }
    }

    return await handleAccessTokenError(error, isRetry, () =>
      updateProject(true, { p_id, project_name, describe }),
    );
  }
};

const getProjectDetailAndCurrentMemberInfo = async (
  isRetry = false,
  { p_id }: { p_id: number },
): Promise<ResProjectDetailAndCurrentMemberInfo> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.get(
      `${SERVER_HOST}/api/v1/project/${p_id}/detail`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      getProjectDetailAndCurrentMemberInfo(true, { p_id }),
    );
  }
};

const searchUserToJoinProject = async (
  isRetry = false,
  { p_id, search }: { p_id: number | undefined; search: string },
): Promise<ResSearchUser> => {
  try {
    if (!p_id || search.length === 0) {
      return {
        ok: true,
        msg: "success",
        data: [],
      };
    }

    const accessToken = getAccessToken();
    const res = await axios.post(
      `${SERVER_HOST}/api/v1/project/${p_id}/search`,
      {
        search,
      },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      searchUserToJoinProject(true, { p_id, search }),
    );
  }
};

const sendInvitation = async (
  isRetry = false,
  {
    p_id,
    to_user_id,
    position,
  }: { p_id: number; to_user_id: number; position: string },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.post(
      `${SERVER_HOST}/api/v1/project/${p_id}/invitation`,
      {
        position,
        to_user_id,
      },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      if (
        error.response.data.msg === "ALREADY_GOT_INVITATION" &&
        error.status === 400
      ) {
        throw error;
      }
    }

    return await handleAccessTokenError(error, isRetry, () =>
      sendInvitation(true, { p_id, to_user_id, position }),
    );
  }
};

const getArchiveProject = async (
  isRetry = false,
): Promise<ResProjectArchive> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.get(`${SERVER_HOST}/api/v1/project/archive`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      getArchiveProject(true),
    );
  }
};

const searchArchiveProject = async (
  isRetry = false,
  { search }: { search: string },
): Promise<ResProjectArchive> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.post(
      `${SERVER_HOST}/api/v1/project/archive/search`,
      { search },
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      searchArchiveProject(false, { search }),
    );
  }
};

const archiveProject = async (
  isRetry = false,
  { p_id, archive }: { p_id: number; archive: boolean },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.put(
      `${SERVER_HOST}/api/v1/project/${p_id}/archive`,
      { archive },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      archiveProject(true, { p_id, archive }),
    );
  }
};

const getProjectInvitations = async (
  isRetry = false,
  { p_id }: { p_id: number | undefined },
): Promise<ResProjectInvitation> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.get(
      `${SERVER_HOST}/api/v1/project/${p_id}/invitations`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      getProjectInvitations(true, { p_id }),
    );
  }
};

const cancelProjectInvite = async (
  isRetry = false,
  { p_id, inbox_id }: { p_id: number; inbox_id: number },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.delete(
      `${SERVER_HOST}/api/v1/project/${p_id}/invitation/${inbox_id}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      cancelProjectInvite(true, { p_id, inbox_id }),
    );
  }
};

const switchPinProject = async (
  isRetry = false,
  { p_id, current_pin_status }: { p_id: number; current_pin_status: boolean },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.put(
      `${SERVER_HOST}/api/v1/project/${p_id}/pin`,
      { current_pin_status },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      switchPinProject(true, { p_id, current_pin_status }),
    );
  }
};

const getProjectChats = async (
  isRetry = false,
  { p_id }: { p_id: number | undefined },
): Promise<ResProjectChats> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.get(`${SERVER_HOST}/api/v1/project/${p_id}/chats`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      getProjectChats(true, { p_id }),
    );
  }
};

export {
  getProjectListData,
  getProjectListDataMore,
  deleteProject,
  searchProject,
  createProject,
  updateProject,
  getProjectDetailAndCurrentMemberInfo,
  searchUserToJoinProject,
  sendInvitation,
  getArchiveProject,
  searchArchiveProject,
  archiveProject,
  getProjectInvitations,
  cancelProjectInvite,
  switchPinProject,
  getProjectChats,
};
