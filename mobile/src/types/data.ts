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
  project_name: string;
  user_id: number;
  is_owner: boolean;
  avatar_seed: string;
}
