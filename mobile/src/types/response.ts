import {
  InboxInvite,
  ProjectItemData,
  ProjectDetailAndCurrentMemberInfo,
  SearchUser,
  ProjectMembers,
  MemberDetail,
  ProjectArchive,
  ProjectInvitation,
  ProjectChats,
} from "./data";

export interface BaseReponse {
  ok: boolean;
  msg: string;
}

export interface CommonResponse extends BaseReponse {
  data: [];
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

export interface ResProjectArchive extends BaseReponse {
  data: ProjectArchive[];
}

export interface InviteDataList extends BaseReponse {
  data: InboxInvite[];
}

export interface ResProjectDetailAndCurrentMemberInfo extends BaseReponse {
  data: [ProjectDetailAndCurrentMemberInfo];
}

export interface ResSearchUser extends BaseReponse {
  data: SearchUser[];
}

export interface ResProjectMembers extends BaseReponse {
  data: ProjectMembers[];
}

export interface ResMemberDetail extends BaseReponse {
  data: [MemberDetail];
}

export interface ResProjectInvitation extends BaseReponse {
  data: ProjectInvitation[];
}

export interface ResProjectChats extends BaseReponse {
  data: ProjectChats[];
}

// ======== socket ========== //

export type TypingMessage = Omit<
  ProjectChats,
  "mc_id" | "content" | "type" | "create_at"
>;

export interface SocketEvent {
  type: "message" | "typing" | "stop_typing";
  data: ProjectChats | TypingMessage;
}

// ======= error response type ============= //
export interface PostResError extends Omit<BaseReponse, "msg"> {
  msg: {
    point: string;
    content: string;
  };
  data: [];
}
