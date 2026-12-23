import { read_sql, write_sql } from "../../configs/database.js";
import type {
  ProjectChats,
  ProjectData,
  ProjectDetailAndCurrentMember,
  ProjectInvitation,
  ProjectMembersData,
  TaskDate,
  TotalEachState,
} from "../../types/query.js";

export const writeNewProject = async (
  project_name: string,
  describe: string,
) => {
  return (await write_sql`
    INSERT INTO projects (project_name, describe)
    VALUES (
    ${project_name},
    ${describe}
    )
    RETURNING p_id
    `) as { p_id: number }[];
};

export const removeProject = async (p_id: number) => {
  await write_sql`
  DELETE FROM projects 
  WHERE p_id = ${p_id}
  `;
};

export const removeAllProjectMembers = async (p_id: number) => {
  await write_sql`
  DELETE FROM members 
  WHERE p_id = ${p_id}
  `;
};

export const removeAllProjectTasks = async (p_id: number) => {
  await write_sql`
  DELETE FROM tasks 
  WHERE p_id = ${p_id}
  `;
};

export const removeAllProjectChats = async (p_id: number) => {
  await write_sql`
  DELETE FROM member_chats
  WHERE p_id = ${p_id}
  `;
};

export const removeAllProjectInboxs = async (p_id: number) => {
  await write_sql`
  DELETE FROM inboxs 
  WHERE p_id = ${p_id}
  `;
};

export const readProjectList = async (user_id: number) => {
  return (await read_sql`
  SELECT
    p.p_id,
    p.project_name,
    p.describe,
    m.is_pin,
    m.left_at
  FROM projects AS p
  INNER JOIN members AS m
    ON p.p_id = m.p_id
  WHERE m.user_id = ${user_id}
    AND m.is_archive_project = ${false}
    AND m.left_at IS NULL
  ORDER BY m.is_pin DESC, p.update_at DESC
  LIMIT 5;
    `) as ProjectData[];
};

export const readProjectListMore = async (user_id: number, start: number) => {
  return (await read_sql`
    SELECT 
      p_id,
      project_name,
      describe
    FROM (
          SELECT
            p.p_id,
            p.project_name,
            p.describe,
            m.is_pin,
            RANK() OVER (ORDER BY m.is_pin DESC, p.update_at DESC) as rn
          FROM projects AS p
          INNER JOIN members AS m
            ON p.p_id = m.p_id
          WHERE m.user_id = ${user_id}
            AND m.is_archive_project = ${false} 
            AND m.left_at IS NULL
          ORDER BY m.is_pin DESC, p.update_at DESC
          )
      WHERE rn BETWEEN ${start} AND ${start + 4}
    `) as ProjectData[];
};

export const readProjectMember = async (projectIdList: number[]) => {
  return (await read_sql`
    WITH CTE_memder_of_each_project AS (
        SELECT 
            p_id,
            is_pin,
            user_id
        FROM members 
        WHERE p_id = ANY(${projectIdList}::int[])
    )

    SELECT 
        cte_m.p_id,
        u.user_id,
        u.avatar_seed,
        u.profile_url,
        cte_m.is_pin
    FROM CTE_memder_of_each_project AS cte_m 
    INNER JOIN users AS u
        ON cte_m.user_id = u.user_id
    `) as ProjectMembersData[];
};

export const readTotalTaskOfEachState = async (projectIdList: number[]) => {
  return (await read_sql`
    SELECT 
        p_id,
        current_state,
        COUNT(*)
    FROM tasks 
    WHERE p_id = ANY(${projectIdList}::int[])
    GROUP BY  p_id ,current_state
    `) as TotalEachState[];
};

export const readTaskData = async (projectIdList: number[]) => {
  return (await read_sql`
    WITH CTE_task_runing_number AS (
        SELECT
        p_id,
        m_id,
        jobs,
        current_state,
        create_at,
        ROW_NUMBER() over (PARTITION BY p_id, current_state ORDER BY create_at DESC) AS rn
    FROM tasks
    WHERE p_id = ANY(${projectIdList}::int[])
    )


    SELECT 
        cte_t.p_id,
        u.user_name,
        m.position,
        cte_t.jobs,
        cte_t.current_state,
        cte_t.create_at
    FROM CTE_task_runing_number AS cte_t
    INNER JOIN members AS m 
        ON cte_t.m_id = m.m_id 
    INNER JOIN users AS u 
        ON m.user_id = u.user_id
    WHERE cte_t.rn <= 2
    `) as TaskDate[];
};

export const writeUpdateProject = async (
  p_id: number,
  project_name: string,
  describe: string,
) => {
  await write_sql`
    UPDATE projects 
    SET project_name = ${project_name},
        describe = ${describe},
        update_at = NOW()
    WHERE p_id = ${p_id}
    `;
};

export const readArchiveProject = async (user_id: number) => {
  return (await read_sql`
  SELECT
    p_id,
    project_name,
    describe
  FROM projects 
  WHERE p_id IN (
                SELECT 
                p_id 
                FROM members 
                WHERE user_id = ${user_id}
                  AND is_archive_project = ${true}
                )

  `) as ProjectData[];
};

export const readSearchArchiveProject = async (
  user_id: number,
  search: string,
) => {
  return (await read_sql`
  SELECT
    p_id,
    project_name,
    describe
  FROM projects 
  WHERE LOWER(project_name) LIKE '%' || ${search} || '%' 
    AND p_id IN (
                SELECT 
                p_id 
                FROM members 
                WHERE user_id = ${user_id}
                  AND is_archive_project = ${true}
                )

  `) as ProjectData[];
};

export const writeUpdateArchiveProject = async (
  m_id: number,
  archive: boolean,
) => {
  await write_sql`
    UPDATE members
    SET is_archive_project = ${!archive}
    WHERE m_id = ${m_id}
    `;
};

export const searchProjectList = async (user_id: number, search: string) => {
  return (await read_sql`
  SELECT 
    p_id,
    project_name,
    describe
  FROM projects 
  WHERE LOWER(project_name) LIKE '%' || ${search} || '%' 
    AND p_id IN (
                SELECT 
                  p_id
                FROM members 
                WHERE user_id = ${user_id} 
                  AND is_archive_project = ${false}
                )
  `) as ProjectData[];
};

// ===== project detail ======== //

export const readProjectDetail = async (p_id: number) => {
  return (await read_sql`
  SELECT 
    p.p_id,
    m.m_id,
    p.project_name,
    p.describe,
    u.user_id,
    u.user_name,
    u.profile_url,
    u.avatar_seed,
    m.position,
    m.is_owner,
    m.is_archive_project,
    m.is_pin,
    m.left_at
  FROM projects AS p
  INNER JOIN members AS m
    ON p.p_id = m.p_id 
  INNER JOIN users AS u 
    ON m.user_id = u.user_id
  WHERE p.p_id = ${p_id}
  `) as ProjectDetailAndCurrentMember[];
};

export const readUserToJoinProject = async (p_id: number, search: string) => {
  return (await read_sql`
  SELECT
    user_id,
    user_name,
    avatar_seed,
    profile_url
  FROM users
  WHERE LOWER(user_name) LIKE '%' || ${search} || '%' 
    AND user_id not in (
                    SELECT 
                      user_id 
                    FROM members 
                    WHERE p_id = ${p_id} 
                      AND left_at IS NULL
                  )
        
  `) as {
    user_id: number;
    user_name: string;
    avatar_seed: string;
    profile_url: string | null;
  }[];
};

export const writeNewInvite = async (
  p_id: number,
  user_id: number,
  position: string,
  to_user_id: number,
) => {
  await write_sql`
  INSERT INTO inboxs (p_id, user_send_invite, user_receive_invite, position)
  VALUES (
  ${p_id},
  ${user_id},
  ${to_user_id},
  ${position}
  )
  `;
};

export const getProjectName = async (p_id: number) => {
  return (await read_sql`
  SELECT 
    project_name
  FROM projects
  WHERE p_id = ${p_id}
  `) as { project_name: string }[];
};

export const readProjectInvitation = async (p_id: number) => {
  return (await read_sql`
  SELECT 
    i.inbox_id,
    u.user_name AS to_user_name,
    u.avatar_seed AS to_user_avatar_seed,
    u.profile_url AS to_user_profile_url,
    i.position,
    i.status,
    i.create_at
  FROM inboxs AS i
  INNER JOIN users AS u
    ON i.user_receive_invite = u.user_id
  WHERE i.p_id = ${p_id}
  `) as ProjectInvitation[];
};

export const deleteProjectInvites = async (p_id: number, inbox_id: number) => {
  return await write_sql`
  DELETE FROM inboxs 
  WHERE  inbox_id = ${inbox_id} 
    AND p_id = ${p_id} 
`;
};

export const isUserAlreadyGotInvite = async (
  p_id: number,
  to_user_id: number,
) => {
  return await read_sql`
  SELECT 
    inbox_id
  FROM inboxs 
  WHERE p_id = ${p_id} and user_receive_invite = ${to_user_id}
  `;
};

export const updateMemberPinProjectStatus = async (
  m_id: number,
  current_pin_status: boolean,
) => {
  await write_sql`
  UPDATE members 
  SET is_pin = ${!current_pin_status}
  WHERE m_id = ${m_id}
  `;
};

export const readProjectChats = async (p_id: number) => {
  return (await read_sql`
    SELECT 
      mc.mc_id,
      mc.p_id,
      mc.m_id,
      u.user_name,
      u.avatar_seed,
      u.profile_url,
      m.position,
      mc.content,
      mc.type,
      mc.create_at
    FROM member_chats AS mc 
    INNER JOIN members AS m
      ON mc.m_id = m.m_id
    INNER JOIN users AS u 
      ON m.user_id = u.user_id
    WHERE mc.p_id = ${p_id}
    ORDER BY mc.mc_id ASC
    `) as ProjectChats[];
};
