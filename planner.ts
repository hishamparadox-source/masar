export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

/** 0 = غير مسجل, 1 = في وقتها, 2 = قضاء / متأخرة */
export type PrayerState = 0 | 1 | 2;

export interface HabitDefinition {
  id: string;
  name: string;
  shortLabel: string;
}

export interface TaskItem {
  id: string;
  text: string;
  done: boolean;
  reminderTime?: string;
}

export interface DayEntry {
  highlight: string;
  habits: Record<string, boolean>;
  prayers: Record<PrayerKey, PrayerState>;
  sleepHours: number | null;
  tasks: [TaskItem, TaskItem, TaskItem];
}

export interface WeekData {
  challengeTitle: string;
  challengeDays: [boolean, boolean, boolean, boolean, boolean, boolean, boolean];
  reviewGood: string;
  reviewBad: string;
  reviewLesson: string;
}

export interface MonthMeta {
  summary: string;
  weeks: Record<number, WeekData>;
}

export interface NotificationSettings {
  enabled: boolean;
  dailyCheckInTime: string;
  lastFiredMap: Record<string, string>;
}

export interface PlannerState {
  version: 1;
  weekStartDay: 6 | 0; // 6 = السبت, 0 = الأحد
  habits: HabitDefinition[];
  days: Record<string, DayEntry>;
  months: Record<string, MonthMeta>;
  notifications: NotificationSettings;
}

export interface WeekBucket {
  weekNumber: number;
  dates: string[]; // 7 YYYY-MM-DD strings
}
