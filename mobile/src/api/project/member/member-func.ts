// library
import axios from "axios";

// utils
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";

// config
import { SERVER_HOST } from "@/config/env";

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

export { leaveProject };
