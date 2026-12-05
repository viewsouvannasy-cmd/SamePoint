import { write_sql } from "../../../configs/database.js";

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

export { removeMember, removeInvite };
