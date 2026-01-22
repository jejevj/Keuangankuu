import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const CHANNEL_ID = 'expense-reminders';
const PERMISSIONS_GRANTED = 'permissions-granted';

export const initializeNotifications = async () => {
  if (!Device.isDevice) {
    console.log('Notifications require physical device');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Notification permission denied');
    return false;
  }

  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Pengingat Pengeluaran',
      description: 'Pengingat untuk mencatat pengeluaran harian',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#88AB8E',
    });
  }

  return true;
};

export const scheduleDailyReminder = async (hour = 20, minute = 0) => {
  const hasPermission = await initializeNotifications();
  if (!hasPermission) return null;

  const trigger = {
    hour,
    minute,
    repeats: true,
  };

  return await Notifications.scheduleNotificationAsync({
    content: {
      title: '💰 Catat Pengeluaran Hari Ini',
      body: 'Jangan lupa mencatat pengeluaran harianmu agar keuangan tetap terkontrol!',
      channelId: CHANNEL_ID,
      priority: Notifications.AndroidNotificationPriority.DEFAULT,
    },
    trigger,
  });
};

export const scheduleBudgetAlert = async (categoryName, spent, budget) => {
  const hasPermission = await initializeNotifications();
  if (!hasPermission) return null;

  const percentage = Math.round((spent / budget) * 100);

  if (percentage < 80) return null;

  let title, body;

  if (percentage >= 100) {
    title = '⚠️ Budget Terlampaui!';
    body = `Budget ${categoryName} telah melampaui batas! Total: ${spent.toLocaleString('id-ID')} dari ${budget.toLocaleString('id-ID')}`;
  } else if (percentage >= 90) {
    title = '🚨 Hampir Melampaui!';
    body = `Budget ${categoryName} sudah ${percentage}%! Sisa: ${(budget - spent).toLocaleString('id-ID')}`;
  } else {
    title = '⚡ Peringatan Budget';
    body = `Budget ${categoryName} sudah ${percentage}% terpakai`;
  }

  return await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      channelId: CHANNEL_ID,
      priority: Notifications.AndroidNotificationPriority.HIGH,
    },
    trigger: null,
  });
};

export const cancelAllNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};

export const getPendingNotifications = async () => {
  return await Notifications.getAllScheduledNotificationsAsync();
};

export const cancelNotification = async (notificationId) => {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
};

export const sendLocalNotification = async (title, body) => {
  const hasPermission = await initializeNotifications();
  if (!hasPermission) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      channelId: CHANNEL_ID,
    },
    trigger: null,
  });
};
