export interface User {
  user_name: string;
  user_email: string;
  avatar_seed: string;
  profile_url: string;
  total_archive_project: number;
}

export interface ProjectData {
  p_id: number;
  project_name: string;
  describe: string;
}

export interface ProjectMembersData {
  p_id: number;
  user_id: number;
  avatar_seed: string;
  profile_url: string;
  is_pin: boolean;
}

export interface TaskDate {
  p_id: number;
  user_name: string;
  position: string;
  jobs: string;
  current_state: "new_task" | "in_review" | "approved";
  create_at: Date;
}

export interface TotalEachState {
  p_id: number;
  current_state: "new_task" | "in_review" | "approved";
  count: number;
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
  creaet_at: Date;
}

export interface ProjectDetailAndCurrentMember {
  p_id: number;
  m_id: number;
  project_name: string;
  describe: string;
  user_id: number;
  user_name: string;
  profile_url: string | null;
  avatar_seed: string;
  position: string;
  is_owner: boolean;
  is_archive_project: boolean;
  is_pin: boolean;
  left_at: Date | null;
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
  status: "accepted" | "pending" | "decline";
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
