import { write_sql } from "../../configs/database.js";

export const writeUpdateExpoPushToken = async (
  user_id: number,
  expo_push_token: string,
) => {
  await write_sql`
    UPDATE users 
    SET expo_push_token = ${expo_push_token}
    WHERE user_id = ${user_id}
    `;
};
