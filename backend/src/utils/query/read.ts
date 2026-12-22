import { read_sql } from "../../configs/database.js";

export const getUserName = async (user_id: number) => {
  return (await read_sql`
    SELECT 
        user_name
    FROM users 
    WHERE user_id = ${user_id}
    `) as { user_name: string }[];
};
