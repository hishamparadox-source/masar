import { useCallback, useEffect, useState } from 'react';
import type { PlannerState } from '../types/planner';
import { formatDateKey, pad2 } from '../utils/calendar';

export type PermissionStatus = NotificationPermission | 'unsupported';

export async function dispatchServiceWorkerNotification(
  title: string,
  body: string,
  tag: string
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const baseUrl = import.meta.env.BASE_URL || '/';
  const iconPath = `${baseUrl}pwa-192x192.png`;

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      if (registration && typeof registration.showNotification === 'function') {
        await registration.showNotification(title, {
          body,
          icon: iconPath,
          badge: iconPath,
          tag,
          dir: 'rtl',
          lang: 'ar',
          data: { url: baseUrl },
        });
        return true;
      }
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'SHOW_NOTIFICATION',
          title,
          body,
          tag,
        });
        return true;
      }
    }

    new Notification(title, {
      body,
      icon: iconPath,
      tag,
      dir: 'rtl',
      lang: 'ar',
    });
    return true;
  } catch {
    return false;
  }
}

export function useNotifications(
  state: PlannerState,
  onMarkFired: (key: string, stamp: string) => void
) {
  const [permission, setPermission] = useState<PermissionStatus>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const requestPermission = useCallback(async (): Promise<PermissionStatus> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const sendTestNotification = useCallback(async () => {
    let current = permission;
    if (current === 'default') {
      current = await requestPermission();
    }
    if (current !== 'granted') {
      return false;
    }
    return dispatchServiceWorkerNotification(
      'كتيّب المسار — تنبيه تجريبي',
      'الإشعارات تعمل بنجاح دون إنترنت لتذكيرك بمهامك وتدوينك اليومي.',
      `test-${Date.now()}`
    );
  }, [permission, requestPermission]);

  useEffect(() => {
    if (!state.notifications.enabled || permission !== 'granted') {
      return;
    }

    const checkReminders = () => {
      const now = new Date();
      const todayKey = formatDateKey(now);
      const currentHHMM = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;

      // 1. Daily check-in reminder
      const dailyKey = `daily-${todayKey}`;
      if (
        state.notifications.dailyCheckInTime === currentHHMM &&
        state.notifications.lastFiredMap[dailyKey] !== currentHHMM
      ) {
        onMarkFired(dailyKey, currentHHMM);
        void dispatchServiceWorkerNotification(
          'وقت التدوين السريع (أقل من 5 دقائق)',
          'سجّل أبرز حدث اليوم، الصلوات، العادات، وساعات النوم في كتيّب المسار.',
          dailyKey
        );
      }

      // 2. Today's tasks with reminder times
      const todayEntry = state.days[todayKey];
      if (todayEntry) {
        todayEntry.tasks.forEach((task) => {
          if (!task.done && task.text.trim() && task.reminderTime === currentHHMM) {
            const taskKey = `task-${todayKey}-${task.id}`;
            if (state.notifications.lastFiredMap[taskKey] !== currentHHMM) {
              onMarkFired(taskKey, currentHHMM);
              void dispatchServiceWorkerNotification(
                'تذكير بمهمة أساسية',
                task.text.trim(),
                taskKey
              );
            }
          }
        });
      }
    };

    checkReminders();
    const timer = window.setInterval(checkReminders, 15000);
    return () => window.clearInterval(timer);
  }, [state.notifications, state.days, permission, onMarkFired]);

  return {
    permission,
    requestPermission,
    sendTestNotification,
  };
}
