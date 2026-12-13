import { read_sql } from "../../configs/database.js";

export const isProjectOwner = async (user_id: number, p_id: number) => {
  return (await read_sql`
    SELECT 
      u.user_name,
      m.is_owner
    FROM members AS m 
    INNER JOIN users as u 
      on m.user_id = u.user_id
    WHERE m.p_id = ${p_id} AND m.user_id = ${user_id}
    `) as { user_name: string; is_owner: boolean }[];
};
