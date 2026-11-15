import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { resolveDayMeal, getLiveMealStatus, MealType } from '../data/messMenu';

const MEAL_SCHEDULES: Record<MealType, { hour: number; minute: number; label: string }> = {
  breakfast: { hour: 7, minute: 30, label: 'Breakfast is Ready' },
  lunch: { hour: 11, minute: 30, label: 'Lunch is Ready' },
  snacks: { hour: 17, minute: 0, label: 'Evening Snacks are Served' },
  dinner: { hour: 19, minute: 30, label: 'Dinner is Ready' },
};

export async function requestNotificationPermissions(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const status = await LocalNotifications.requestPermissions();
    return status.display === 'granted';
  } catch (err) {
    console.warn('Could not request notification permissions:', err);
    return false;
  }
}

export async function scheduleMealNotifications(
  messPlan: MealType[],
  messNumber?: string,
  hostel?: string,
  favorites: string[] = [],
  flipWeekParity = false
) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    // Cancel existing scheduled notifications first
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel(pending);
    }

    if (!messPlan || messPlan.length === 0) return;

    const now = new Date();
    const notifications = [];
    const subtitle = [hostel, messNumber].filter(Boolean).join(' · ');

    let notifId = 2000;

    // Schedule rolling 7 days of alerts 15 minutes before each meal
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const targetDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);
      const dayStatus = getLiveMealStatus(targetDay, flipWeekParity);

      for (const meal of messPlan) {
        notifId++;
        const config = MEAL_SCHEDULES[meal];
        const plan = resolveDayMeal(dayStatus.week, dayStatus.dayIndex, meal, dayStatus.season);
        const favMatches = plan.dishes
          .filter((d) => favorites.includes(d.name))
          .map((d) => d.name);
        const dishesSummary = plan.dishes
          .slice(0, 4)
          .map((d) => d.name)
          .join(', ');

        const mealStart = new Date(targetDay);
        const isSunday = targetDay.getDay() === 0;
        const schedHour =
          isSunday && meal === 'breakfast' ? 8 : isSunday && meal === 'lunch' ? 12 : config.hour;
        const schedMin =
          isSunday && meal === 'breakfast' ? 0 : isSunday && meal === 'lunch' ? 30 : config.minute;
        mealStart.setHours(schedHour, schedMin, 0, 0);

        const scheduleTime = new Date(mealStart.getTime() - 15 * 60 * 1000);

        // Only schedule if time is in the future
        if (scheduleTime.getTime() > now.getTime()) {
          const title =
            favMatches.length > 0
              ? `❤️ ${favMatches[0]} in 15m (${plan.label})`
              : `${config.label} in 15m${subtitle ? ` · ${subtitle}` : ''}`;

          notifications.push({
            id: notifId,
            title,
            body: dishesSummary || plan.summary,
            schedule: {
              at: scheduleTime,
              allowWhileIdle: true,
            },
            smallIcon: 'ic_launcher_round',
          });
        }
      }
    }

    if (notifications.length > 0) {
      await LocalNotifications.schedule({ notifications });
    }
  } catch (err) {
    console.warn('Failed to schedule meal notifications:', err);
  }
}

export async function cancelAllMealNotifications() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel(pending);
    }
  } catch {
    // Ignore notification cancellation errors
  }
}

export async function sendInstantTestNotification(meal: MealType, messNumber?: string) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const perm = await requestNotificationPermissions();
    if (!perm) return;

    const now = new Date();
    const live = getLiveMealStatus(now);
    const plan = resolveDayMeal(live.week, live.dayIndex, meal, live.season);
    const config = MEAL_SCHEDULES[meal];
    const dishesSummary = plan.dishes
      .slice(0, 4)
      .map((d) => d.name)
      .join(', ');

    await LocalNotifications.schedule({
      notifications: [
        {
          id: Math.floor(Math.random() * 100000),
          title: `${config.label}${messNumber ? ` (${messNumber})` : ''}`,
          body: dishesSummary || plan.summary,
          schedule: { at: new Date(Date.now() + 1000) },
          smallIcon: 'ic_launcher_round',
        },
      ],
    });
  } catch (err) {
    console.warn('Failed to send test notification:', err);
  }
}
