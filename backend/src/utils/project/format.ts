import type {
  ProjectData,
  ProjectDetailAndCurrentMember,
  ProjectMembersData,
  TaskDate,
  TotalEachState,
} from "../../types/query.js";

// maximum szie of projectData is 5
// maximum szie of memberSeend is depend on how many member in that project
// maximum szie of totalEachState is 15
// maximum szie of taskDate is 30
// so with we will not lost a lof of performance to
// format data structure
export function formatProjectData(
  user_id: number,
  projectData: ProjectData[],
  memberData: ProjectMembersData[],
  totalEachState: TotalEachState[],
  taskDate: TaskDate[],
) {
  const result: {
    p_id: number;
    project_name: string;
    describe: string;
    is_pin: boolean;
    member_seeds: { avatar_seed: string; profile_url: string | null }[];
    new_task: {
      count: number;
      data: TaskDate[];
    };
    in_review: {
      count: number;
      data: TaskDate[];
    };
    approved: {
      count: number;
      data: TaskDate[];
    };
  }[] = [];
  if (projectData.length === 0) {
    return [];
  }

  // this is use to store index of project id
  // exmaple {12: {index: 1}}
  // p_id 12  have is at index one of the arary i way help us to not loop thought the array every time
  // when use to find that id
  const exsitItem: Record<string, { index: number }> = {};
  for (const item of projectData) {
    if (!exsitItem[item.p_id]) {
      exsitItem[item.p_id] = { index: result.length };
      result.push({
        p_id: item.p_id,
        project_name: item.project_name,
        describe: item.describe,
        is_pin: false,
        member_seeds: [],
        new_task: {
          count: 0,
          data: [],
        },
        in_review: {
          count: 0,
          data: [],
        },
        approved: {
          count: 0,
          data: [],
        },
      });
    }
  }

  // loop memberSeed to push member seed to it own project
  for (const item of memberData) {
    const index = exsitItem[item.p_id].index;
    result[index].member_seeds.push({
      avatar_seed: item.avatar_seed,
      profile_url: item.profile_url,
    });
    if (item.user_id === user_id) {
      result[index].is_pin = item.is_pin;
    }
  }

  // loop totalEachState push total to it own state of it own project
  for (const item of totalEachState) {
    const index = exsitItem[item.p_id].index;
    result[index][item.current_state].count = Number(item.count);
  }

  // loop taskData to push task to it own state of it own project
  for (const item of taskDate) {
    const index = exsitItem[item.p_id].index;
    if (item.current_state === "approved") {
      if (isThenMoreEightMinAgo(item.create_at)) {
        continue;
      }
    }

    result[index][item.current_state].data.push(item);
  }
  return result;
}

// this function is use filter approved tasks that have been done more then 8 minutes out
function isThenMoreEightMinAgo(time: Date) {
  const eightMinutesMs = 8 * 60 * 1000;
  return Date.now() - time.getTime() > eightMinutesMs;
}

export function formatProjectDetail(
  user_id: number,
  data: ProjectDetailAndCurrentMember[],
) {
  const results: {
    member?: {
      m_id: number;
      user_name: string;
      avatar_seed: string;
      profile_url: string | null;
      is_owner: boolean;
      is_archive_project: boolean;
      is_pin: boolean;
      position: string;
    };
    project?: {
      p_id: number;
      project_name: string;
      describe: string;
      member_seeds: { avatar_seed: string; profile_url: string | null }[];
    };
  } = {};

  const first = data[0];
  if (first) {
    results.project = {
      p_id: first.p_id,
      project_name: first.project_name,
      describe: first.describe,
      member_seeds: [],
    };
  }

  data.forEach((item) => {
    if (user_id === item.user_id) {
      results.member = {
        m_id: item.m_id,
        user_name: item.user_name,
        avatar_seed: item.avatar_seed,
        profile_url: item.profile_url,
        is_owner: item.is_owner,
        is_archive_project: item.is_archive_project,
        is_pin: item.is_pin,
        position: item.position,
      };
    }

    if (item.left_at === null) {
      results?.project?.member_seeds.push({
        avatar_seed: item.avatar_seed,
        profile_url: item.profile_url,
      });
    }
  });

  return results;
}
