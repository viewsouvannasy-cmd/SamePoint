export interface ProjectItemData {
  p_id: number;
  project_name: string;
  describe: string;
  is_pin: boolean;
  member_seeds: { avatar_seed: string; profile_url: string | null }[];
  new_task: TaskData;
  in_review: TaskData;
  approved: TaskData;
}

export interface TaskData {
  count: number;
  data: {
    p_id: number;
    user_name: string;
    position: string;
    jobs: string;
    current_state: "new_task" | "in_review" | "approved";
    create_at: Date;
  }[];
}

export interface InboxInvite {
  inbox_id: number;
  p_id: number;
  project_name: string;
  user_send_invite_name: string;
  user_send_invite_seed: string;
  user_send_invite_profile_url: string | null;
  position: string;
  status: "pending" | "accepted" | "declined";
  create_at: Date;
}

export interface ProjectDetailAndCurrentMemberInfo {
  member: {
    m_id: number;
    user_name: string;
    avatar_seed: string;
    profile_url: string | null;
    is_owner: boolean;
    is_archive_project: boolean;
    is_pin: boolean;
    position: string;
  };
  project: {
    p_id: number;
    project_name: string;
    describe: string;
    member_seeds: { avatar_seed: string; profile_url: string | null }[];
  };
}

export interface ProjectArchive {
  p_id: number;
  project_name: string;
  describe: string;
}

export interface SearchUser {
  user_id: number;
  user_name: string;
  avatar_seed: string;
  profile_url: string | null;
}

export interface ProjectMembers {
  m_id: number;
  user_name: string;
  avatar_seed: string;
  profile_url: string | null;
  position: string;
}

export interface MemberDetail {
  m_id: number;
  user_name: string;
  avatar_seed: string;
  profile_url: string | null;
  position: string;
  create_at: Date;
}

export interface ProjectInvitation {
  inbox_id: number;
  to_user_name: string;
  to_user_avatar_seed: string;
  to_user_profile_url: string | null;
  position: string;
  status: "accepted" | "pending" | "declined";
  create_at: Date;
}

export interface ProjectChats {
  mc_id: number;
  p_id: number;
  m_id: number;
  user_name: string;
  avatar_seed: string;
  profile_url: string | null;
  position: string;
  content: string;
  type: "syetem" | "user";
  create_at: Date;
}
