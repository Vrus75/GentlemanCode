import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import i18n from '@/i18n';

const DAILY_ID = 'daily-rule';

/** Programme (ou annule) le rappel quotidien à l'heure choisie. Sans effet sur le web. */
export async function scheduleDailyReminder(time: string | null): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    await Notifications.cancelScheduledNotificationAsync(DAILY_ID).catch(() => undefined);
    if (!time) return true;
    const { granted } = await Notifications.requestPermissionsAsync();
    if (!granted) return false;
    const [hour, minute] = time.split(':').map(Number);
    await Notifications.scheduleNotificationAsync({
      identifier: DAILY_ID,
      content: { title: i18n.t('notification.title'), body: i18n.t('notification.body') },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
    });
    return true;
  } catch {
    return false;
  }
}

export const REMINDER_TIMES = ['07:30', '12:30', '20:00'] as const;
