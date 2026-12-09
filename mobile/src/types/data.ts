export interface ProjectItemData {
  p_id: number;
  project_name: string;
  describe: string;
  member_seeds: string[];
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
  position: string;
  status: "pending" | "accepted" | "declined";
  create_at: Date;
}

export interface ProjectDetail {
  p_id: number;
  m_id: number;
  describe: string;
  project_name: string;
  is_owner: boolean;
  is_archive_project: boolean;
  member_seeds: string[];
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
}

export interface ProjectMembers {
  m_id: number;
  user_name: string;
  avatar_seed: string;
  position: string;
}
export interface MemberDetail {
  m_id: number;
  user_name: string;
  avatar_seed: string;
  position: string;
  create_at: Date;
}
