import { read_sql, write_sql } from "../../configs/database.js";

// types
import type { InboxInvite, User } from "../../types/query.js";

export const getUserData = async (user_id: number) => {
  return (await read_sql`           
        SELECT 
            user_name,
            user_email,
            avatar_seed,
            profile_url,
            (
                SELECT 
                count(*)
                FROM members 
                WHERE user_id = ${user_id} AND is_archive_project = TRUE
            ) AS total_archive_project
        FROM users
        WHERE user_id = ${user_id}
        `) as [User] | [];
};

export const readUserProfile = async (user_id: number) => {
  return (await read_sql`
    SELECT 
        avatar_seed,
        profile_url
    FROM users  
    WHERE user_id = ${user_id}
    `) as [{ avatar_seed: string; profile_url: string | null }] | [];
};

export const updateUserName = async (user_id: number, new_name: string) => {
  return (await write_sql`
    UPDATE users 
    SET user_name = ${new_name}
    WHERE user_id = ${user_id}
    RETURNING user_id
    `) as [{ user_id: number }] | [];
};

export const getInviteData = async (user_id: number) => {
  return (await read_sql`
    SELECT 
        i.inbox_id,
        i.p_id,
        p.project_name,
        u.user_name as user_send_invite_name,
        u.avatar_seed as user_send_invite_seed,
        u.profile_url as user_send_invite_profile_url,
        i.position,
        i.status,
        i.create_at
    FROM inboxs AS i
    INNER JOIN users AS u
        ON i.user_send_invite = u.user_id
    INNER JOIN projects AS p 
        ON i.p_id = p.p_id
    WHERE i.user_receive_invite = ${user_id}
    ORDER BY i.create_at DESC
    `) as InboxInvite[];
};

export const isUserGotInvite = async (inbox_id: number, user_id: number) => {
  const results = (await read_sql`
  SELECT 
  p_id
  FROM inboxs 
  WHERE inbox_id= ${inbox_id} AND user_receive_invite = ${user_id}
  `) as { p_id: number }[];

  return results;
};

export const checkUserHaveBeenMember = async (
  p_id: number,
  user_id: number,
) => {
  const [row] = (await read_sql`
  SELECT 
    m_id
  FROM members 
  WHERE user_id = ${user_id}
    AND p_id = ${p_id}
  `) as { m_id: number }[];

  if (!row) {
    return null;
  }

  return row;
};

export const updateInviteStatus = async (
  inbox_id: number,
  status: "accepted" | "declined",
) => {
  await write_sql`
    UPDATE inboxs 
    SET status  = ${status}
    WHERE inbox_id = ${inbox_id}
    `;
};

export const updateUserProfileUrl = async (
  user_id: number,
  url: string | null,
) => {
  await write_sql`
  UPDATE users 
  SET profile_url = ${url}
  WHERE user_id = ${user_id}
  `;
};
