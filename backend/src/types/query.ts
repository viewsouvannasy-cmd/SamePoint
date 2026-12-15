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

export interface ProjectDetail {
  p_id: number;
  m_id: number;
  project_name: string;
  describe: string;
  user_id: number;
  profile_url: string | null;
  is_owner: boolean;
  is_archive_project: boolean;
  avatar_seed: string;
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
