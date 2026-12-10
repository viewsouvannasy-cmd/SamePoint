import { Alert, Platform } from "react-native";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const setupNotifications = async () => {
  if (Platform.OS === "android")
    await Notifications.setNotificationChannelAsync("default", {
      name: "Default",
      importance: Notifications.AndroidImportance.MAX,
    });

  let { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") {
    ({ status } = await Notifications.requestPermissionsAsync());
  }

  if (status !== "granted") {
    Alert.alert("Notifications are turned off", "Enable them in Settings.");
  }
};

function notifyNow() {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "hello",
      body: "this a first notification in expo react native",
      data: { type: "invite", url: "/(tab)/inbox" },
    },
    trigger: null,
  });
}

// function notifyLater() {
//   return Notifications.scheduleNotificationAsync({
//     content: { title: "Reminder ", body: "5 seconds have passed" },
//     trigger: {
//       type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
//       seconds: 5,
//       channelId: "default",
//     },
//   });
// }

export { setupNotifications, notifyNow };
