import axios from "axios";

type PushMessage = {
  to: string | string[];
  title: string;
  body: string;
  sound?: "default";
  data?: Record<string, unknown>;
};

const pushExpoNotification = async (message: PushMessage) => {
  try {
    const res = await axios.post(
      "https://exp.host/--/api/v2/push/send",
      message,
    );
    console.log(res.data);
    return res.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("push failed:", error.response?.data);
    } else {
      console.error("push failed:", error);
    }
  }
};

export { pushExpoNotification };
