// library
import axios from "axios";

// utils
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";

// config
import { SERVER_HOST } from "@/config/env";

// type
import type { ResProjectMembers } from "@/types/response";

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

export { leaveProject, getProjectMembers, searchMembers };
