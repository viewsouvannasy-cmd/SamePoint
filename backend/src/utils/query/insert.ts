import { write_sql } from "../../configs/database.js";

export const writeNewMember = async (
  p_id: number,
  user_id: number,
  position: string,
  is_owner: boolean,
) => {
  return (await write_sql`
    INSERT INTO members (p_id, user_id, position, is_owner)
    VALUES (
    ${p_id},
    ${user_id},
    ${position},
    ${is_owner}
    )
    RETURNING m_id
    `) as { m_id: number }[];
};

export const writeNewMessage = async (
  p_id: number,
  m_id: number,
  content: string,
  type: "user" | "system",
) => {
  return (await write_sql`
  INSERT INTO member_chats (p_id ,m_id , content, type)
  VALUES (
  ${p_id},
  ${m_id},
  ${content},
  ${type}
  )
  RETURNING mc_id
  `) as { mc_id: number }[];
};
