// library
import axios, { isAxiosError } from "axios";

// utils
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";

// config
import { SERVER_HOST } from "@/config/env";

// type
import type { ResMemberDetail, ResProjectMembers } from "@/types/response";

const getProjectMembers = async (
  isRetry = false,
  { p_id }: { p_id: number | undefined },
): Promise<ResProjectMembers> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.get(
      `${SERVER_HOST}/api/v1/project/${p_id}/member`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      getProjectMembers(true, { p_id }),
    );
  }
};

const searchMembers = async (
  isRetry = false,
  { p_id, search }: { p_id: number | undefined; search: string },
): Promise<ResProjectMembers> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.post(
      `${SERVER_HOST}/api/v1/project/${p_id}/member/search`,
      { search },
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      searchMembers(true, { p_id, search }),
    );
  }
};

const leaveProject = async (
  isRetry = false,
  { p_id }: { p_id: number },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.delete(`${SERVER_HOST}/api/v1/project/${p_id}/member`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      leaveProject(true, { p_id }),
    );
  }
};

const getMemberDetail = async (
  isRetry = false,
  { p_id, m_id }: { p_id: number | undefined; m_id: number | undefined },
): Promise<ResMemberDetail> => {
  try {
    const accessToken = getAccessToken();
    const res = await axios.get(
      `${SERVER_HOST}/api/v1/project/${p_id}/member/${m_id}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    return res.data;
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      getMemberDetail(true, { p_id, m_id }),
    );
  }
};

const changeMemberPosition = async (
  isRetry = false,
  {
    p_id,
    m_id,
    new_position,
  }: {
    p_id: number;
    m_id: number;
    new_position: string;
  },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.put(
      `${SERVER_HOST}/api/v1/project/${p_id}/member/${m_id}/position`,
      {
        new_position,
      },
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      if (error.status === 400) {
        throw error;
      }
    }

    return await handleAccessTokenError(error, isRetry, () =>
      changeMemberPosition(true, { p_id, m_id, new_position }),
    );
  }
};

const deleteMember = async (
  isRetry = false,
  { p_id, m_id }: { p_id: number; m_id: number },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.delete(
      `${SERVER_HOST}/api/v1/project/${p_id}/member/${m_id}`,

      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      deleteMember(true, { p_id, m_id }),
    );
  }
};

const memberSendMessage = async (
  isRetry = false,
  { p_id, m_id, content }: { p_id: number; m_id: number; content: string },
): Promise<void> => {
  try {
    const accessToken = getAccessToken();
    await axios.post(
      `${SERVER_HOST}/api/v1/project/${p_id}/member/${m_id}/chat`,
      { content },
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
  } catch (error) {
    return await handleAccessTokenError(error, isRetry, () =>
      memberSendMessage(true, { p_id, m_id, content }),
    );
  }
};

export {
  leaveProject,
  getProjectMembers,
  searchMembers,
  getMemberDetail,
  changeMemberPosition,
  deleteMember,
  memberSendMessage,
};
