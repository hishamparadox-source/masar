import { useCallback, useEffect, useState } from 'react';
import type {
  DayEntry,
  HabitDefinition,
  PlannerState,
  PrayerKey,
  PrayerState,
  WeekData,
} from '../types/planner';
import { createEmptyDayEntry, createEmptyWeekData } from '../utils/calendar';

const STORAGE_KEY = 'masar_booklet_planner_v1';

const DEFAULT_HABITS: HabitDefinition[] = [
  { id: 'h-quran', name: 'ورد القرآن', shortLabel: 'قرآن' },
  { id: 'h-sport', name: 'الرياضة والحركة', shortLabel: 'رياضة' },
  { id: 'h-read', name: 'القراءة والتعلّم', shortLabel: 'قراءة' },
  { id: 'h-water', name: 'شرب الماء الكافي', shortLabel: 'ماء' },
  { id: 'h-focus', name: 'عمل عميق بلا تشتت', shortLabel: 'تركيز' },
];

function createDefaultState(): PlannerState {
  return {
    version: 1,
    weekStartDay: 6,
    habits: DEFAULT_HABITS,
    days: {},
    months: {},
    notifications: {
      enabled: false,
      dailyCheckInTime: '21:00',
      lastFiredMap: {},
    },
  };
}

function loadInitialState(): PlannerState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PlannerState>;
    if (!parsed || typeof parsed !== 'object') return createDefaultState();

    return {
      version: 1,
      weekStartDay: parsed.weekStartDay === 0 ? 0 : 6,
      habits:
        Array.isArray(parsed.habits) && parsed.habits.length > 0
          ? parsed.habits
          : DEFAULT_HABITS,
      days: parsed.days && typeof parsed.days === 'object' ? parsed.days : {},
      months: parsed.months && typeof parsed.months === 'object' ? parsed.months : {},
      notifications: {
        enabled: Boolean(parsed.notifications?.enabled),
        dailyCheckInTime: parsed.notifications?.dailyCheckInTime || '21:00',
        lastFiredMap:
          parsed.notifications?.lastFiredMap &&
          typeof parsed.notifications.lastFiredMap === 'object'
            ? parsed.notifications.lastFiredMap
            : {},
      },
    };
  } catch {
    return createDefaultState();
  }
}

export function usePlannerStore() {
  const [state, setState] = useState<PlannerState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const getDay = useCallback(
    (dateKey: string): DayEntry => {
      return state.days[dateKey] ?? createEmptyDayEntry(dateKey);
    },
    [state.days]
  );

  const updateDay = useCallback(
    (dateKey: string, updater: (prev: DayEntry) => DayEntry) => {
      setState((prev) => {
        const current = prev.days[dateKey] ?? createEmptyDayEntry(dateKey);
        return {
          ...prev,
          days: {
            ...prev.days,
            [dateKey]: updater(current),
          },
        };
      });
    },
    []
  );

  const toggleHabit = useCallback(
    (dateKey: string, habitId: string) => {
      updateDay(dateKey, (day) => ({
        ...day,
        habits: {
          ...day.habits,
          [habitId]: !day.habits[habitId],
        },
      }));
    },
    [updateDay]
  );

  const cyclePrayer = useCallback(
    (dateKey: string, prayer: PrayerKey) => {
      updateDay(dateKey, (day) => {
        const current = day.prayers[prayer] ?? 0;
        const next: PrayerState = current === 0 ? 1 : current === 1 ? 2 : 0;
        return {
          ...day,
          prayers: {
            ...day.prayers,
            [prayer]: next,
          },
        };
      });
    },
    [updateDay]
  );

  const setSleepHours = useCallback(
    (dateKey: string, hours: number | null) => {
      updateDay(dateKey, (day) => ({
        ...day,
        sleepHours: hours,
      }));
    },
    [updateDay]
  );

  const setHighlight = useCallback(
    (dateKey: string, highlight: string) => {
      updateDay(dateKey, (day) => ({
        ...day,
        highlight,
      }));
    },
    [updateDay]
  );

  const updateTask = useCallback(
    (
      dateKey: string,
      taskIndex: 0 | 1 | 2,
      patch: { text?: string; done?: boolean; reminderTime?: string }
    ) => {
      updateDay(dateKey, (day) => {
        const nextTasks = [...day.tasks] as DayEntry['tasks'];
        nextTasks[taskIndex] = {
          ...nextTasks[taskIndex],
          ...patch,
        };
        return {
          ...day,
          tasks: nextTasks,
        };
      });
    },
    [updateDay]
  );

  const getMonthSummary = useCallback(
    (monthKey: string): string => {
      return state.months[monthKey]?.summary ?? '';
    },
    [state.months]
  );

  const setMonthSummary = useCallback((monthKey: string, summary: string) => {
    setState((prev) => {
      const existing = prev.months[monthKey] ?? { summary: '', weeks: {} };
      return {
        ...prev,
        months: {
          ...prev.months,
          [monthKey]: {
            ...existing,
            summary,
          },
        },
      };
    });
  }, []);

  const getWeekData = useCallback(
    (monthKey: string, weekNumber: number): WeekData => {
      return state.months[monthKey]?.weeks[weekNumber] ?? createEmptyWeekData();
    },
    [state.months]
  );

  const updateWeekData = useCallback(
    (monthKey: string, weekNumber: number, updater: (prev: WeekData) => WeekData) => {
      setState((prev) => {
        const monthMeta = prev.months[monthKey] ?? { summary: '', weeks: {} };
        const currentWeek = monthMeta.weeks[weekNumber] ?? createEmptyWeekData();
        return {
          ...prev,
          months: {
            ...prev.months,
            [monthKey]: {
              ...monthMeta,
              weeks: {
                ...monthMeta.weeks,
                [weekNumber]: updater(currentWeek),
              },
            },
          },
        };
      });
    },
    []
  );

  const addHabit = useCallback((name: string, shortLabel: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const cleanShort = (shortLabel.trim() || cleanName).slice(0, 8);
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          id: `h-${Date.now()}`,
          name: cleanName,
          shortLabel: cleanShort,
        },
      ],
    }));
  }, []);

  const updateHabit = useCallback((id: string, name: string, shortLabel: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === id
          ? {
              ...h,
              name: name.trim() || h.name,
              shortLabel: shortLabel.trim() || h.shortLabel,
            }
          : h
      ),
    }));
  }, []);

  const removeHabit = useCallback((id: string) => {
    setState((prev) => {
      if (prev.habits.length <= 1) return prev;
      return {
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
      };
    });
  }, []);

  const setWeekStartDay = useCallback((weekStartDay: 6 | 0) => {
    setState((prev) => ({
      ...prev,
      weekStartDay,
    }));
  }, []);

  const updateNotifications = useCallback(
    (patch: { enabled?: boolean; dailyCheckInTime?: string }) => {
      setState((prev) => ({
        ...prev,
        notifications: {
          ...prev.notifications,
          ...patch,
        },
      }));
    },
    []
  );

  const markNotificationFired = useCallback((key: string, stamp: string) => {
    setState((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        lastFiredMap: {
          ...prev.notifications.lastFiredMap,
          [key]: stamp,
        },
      },
    }));
  }, []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `masar-booklet-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [state]);

  const importJson = useCallback(async (file: File): Promise<boolean> => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<PlannerState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.days || !parsed.months) {
        return false;
      }
      setState({
        version: 1,
        weekStartDay: parsed.weekStartDay === 0 ? 0 : 6,
        habits:
          Array.isArray(parsed.habits) && parsed.habits.length > 0
            ? parsed.habits
            : DEFAULT_HABITS,
        days: parsed.days,
        months: parsed.months,
        notifications: {
          enabled: Boolean(parsed.notifications?.enabled),
          dailyCheckInTime: parsed.notifications?.dailyCheckInTime || '21:00',
          lastFiredMap: parsed.notifications?.lastFiredMap || {},
        },
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = createDefaultState();
    setState(fresh);
  }, []);

  return {
    state,
    getDay,
    toggleHabit,
    cyclePrayer,
    setSleepHours,
    setHighlight,
    updateTask,
    getMonthSummary,
    setMonthSummary,
    getWeekData,
    updateWeekData,
    addHabit,
    updateHabit,
    removeHabit,
    setWeekStartDay,
    updateNotifications,
    markNotificationFired,
    exportJson,
    importJson,
    resetAllData,
  };
}
