import { read_sql, write_sql } from "../../../configs/database.js";

// type
import type { MemberDetail, ProjectMembers } from "../../../types/query.js";

const readProjectMembers = async (p_id: number) => {
  return (await read_sql`
  SELECT 
    m.m_id,
    u.user_name,
    u.avatar_seed,
    u.profile_url,
    m.position
  FROM members AS m
  INNER JOIN users AS u 
    ON m.user_id = u.user_id
  WHERE m.p_id = ${p_id}
    AND m.left_at IS NULL
  `) as ProjectMembers[];
};

const readSearchMembers = async (p_id: number, search: string) => {
  return (await read_sql`
  SELECT 
    m.m_id,
    u.user_name,
    u.avatar_seed,
    u.profile_url,
    m.position
  FROM members AS m
  INNER JOIN users AS u 
    ON m.user_id = u.user_id
  WHERE p_id = ${p_id} 
    AND (
        LOWER(u.user_name) LIKE '%' || ${search} || '%' OR 
        LOWER(m.position) LIKE '%' || ${search} || '%'
        )
  `) as ProjectMembers[];
};

const removeMember = async (m_id: number) => {
  const rows = (await write_sql`
    DELETE FROM members 
    WHERE m_id = ${m_id}
    RETURNING user_id AS member_user_id
    `) as { member_user_id: number }[];

  if (rows.length === 0) {
    return [{ member_user_id: Infinity }];
  }

  return rows;
};

const memberLeaveProject = async (m_id: number) => {
  const rows = (await write_sql`
  UPDATE members 
  SET left_at = NOW()
  WHERE m_id = ${m_id}
  RETURNING user_id AS member_user_id
  `) as { member_user_id: number }[];

  if (rows.length === 0) {
    return [{ member_user_id: Infinity }];
  }

  return rows;
};

const memberReturnToProject = async (m_id: number) => {
  await write_sql`
  UPDATE members 
  SET left_at = ${null}
  WHERE m_id = ${m_id}
  `;
};

const removeInvite = async (p_id: number, user_id: number) => {
  await write_sql`
  DELETE FROM inboxs 
  WHERE p_id = ${p_id} 
    AND user_receive_invite = ${user_id}
  `;
};

const readMemberDetail = async (m_id: number) => {
  return (await read_sql`
  SELECT 
  m.m_id, 
  u.user_name,
  u.avatar_seed,
  u.profile_url,
  m.position,
  m.create_at
  FROM members as m
  INNER JOIN users as u 
    ON m.user_id = u.user_id 
  WHERE m_id = ${m_id}
  `) as MemberDetail[];
};

const updateMemberPosition = async (m_id: number, new_position: string) => {
  await write_sql`
  UPDATE members 
  SET position = ${new_position}
  WHERE m_id = ${m_id}
  `;
};

const removeAllMemberTasks = async (m_id: number) => {
  await write_sql`
  DELETE FROM tasks  
  WHERE m_id = ${m_id}
  `;
};

export {
  readProjectMembers,
  removeMember,
  memberLeaveProject,
  memberReturnToProject,
  removeInvite,
  readSearchMembers,
  readMemberDetail,
  updateMemberPosition,
  removeAllMemberTasks,
};
