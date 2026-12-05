import { read_sql, write_sql } from "../../../configs/database.js";

// type
import type { ProjectMembers } from "../../../types/query.js";

const readProjectMembers = async (p_id: number) => {
  return (await read_sql`
  SELECT 
    m.m_id,
    u.user_name,
    u.avatar_seed,
    m.position
  FROM members AS m
  INNER JOIN users AS u 
    ON m.user_id = u.user_id
  WHERE p_id = ${p_id}
  `) as ProjectMembers[];
};

const readSearchMembers = async (p_id: number, search: string) => {
  return (await read_sql`
  SELECT 
    m.m_id,
    u.user_name,
    u.avatar_seed,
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
  await write_sql`
    DELETE FROM members 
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

export { readProjectMembers, removeMember, removeInvite, readSearchMembers };
