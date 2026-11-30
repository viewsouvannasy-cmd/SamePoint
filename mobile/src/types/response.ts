import { ProjectDetail } from "./../../../backend/src/types/query";
import { InboxInvite, ProjectItemData } from "./data";

export interface BaseReponse {
  ok: boolean;
  msg: string;
}

export interface GoogleResigter extends BaseReponse {
  data: [{ accessToken: string; refreshToken: string }];
}

export interface RefreshToken extends BaseReponse {
  data: [{ accessToken: string }];
}

export interface User extends BaseReponse {
  data: [
    {
      user_name: string;
      user_email: string;
      avatar_seed: string;
      profile_url: string;
      total_archive_project: number;
    },
  ];
}

export interface UserProfile extends BaseReponse {
  data: [
    {
      avatar_seed: string;
      profile_url: string;
    },
  ];
}

export interface ProjectDataList extends BaseReponse {
  data: ProjectItemData[];
}

export interface InviteDataList extends BaseReponse {
  data: InboxInvite[];
}

export interface ResProjectDetait extends BaseReponse {
  data: ProjectDetail[];
}

// ======= error response type ============= //
export interface PostResError extends Omit<BaseReponse, "msg"> {
  msg: {
    point: string;
    content: string;
  };
  data: [];
}
