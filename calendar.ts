import type { DayEntry, PrayerKey, WeekBucket, WeekData } from '../types/planner';

export const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export const ARABIC_DAYS_FULL = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export const ARABIC_DAYS_SHORT = [
  'أحد',
  'إثن',
  'ثلا',
  'أرب',
  'خمي',
  'جمع',
  'سبت',
];

export const WEEK_ORDINALS = [
  'الأسبوع الأول',
  'الأسبوع الثاني',
  'الأسبوع الثالث',
  'الأسبوع الرابع',
  'الأسبوع الخامس',
  'الأسبوع السادس',
];

export const PRAYER_LABELS: { key: PrayerKey; name: string; short: string }[] = [
  { key: 'fajr', name: 'الفجر', short: 'ف' },
  { key: 'dhuhr', name: 'الظهر', short: 'ظ' },
  { key: 'asr', name: 'العصر', short: 'ع' },
  { key: 'maghrib', name: 'المغرب', short: 'م' },
  { key: 'isha', name: 'العشاء', short: 'ش' },
];

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function formatMonthKey(year: number, monthIndex: number): string {
  return `${year}-${pad2(monthIndex + 1)}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getDaysInMonth(year: number, monthIndex: number): string[] {
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const list: string[] = [];
  for (let d = 1; d <= count; d++) {
    list.push(`${year}-${pad2(monthIndex + 1)}-${pad2(d)}`);
  }
  return list;
}

export function getMonthWeeks(
  year: number,
  monthIndex: number,
  weekStartDay: 6 | 0
): WeekBucket[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const lastOfMonth = new Date(year, monthIndex + 1, 0);

  const firstDayOfWeek = firstOfMonth.getDay();
  const offsetToStart = (firstDayOfWeek - weekStartDay + 7) % 7;
  const cursor = new Date(year, monthIndex, 1 - offsetToStart);

  const weeks: WeekBucket[] = [];
  let weekNumber = 1;

  while (cursor <= lastOfMonth && weeks.length < 6) {
    const dates: string[] = [];
    for (let i = 0; i < 7; i++) {
      dates.push(formatDateKey(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push({ weekNumber, dates });
    weekNumber += 1;
  }

  return weeks;
}

export function createEmptyDayEntry(dateKey: string): DayEntry {
  return {
    highlight: '',
    habits: {},
    prayers: {
      fajr: 0,
      dhuhr: 0,
      asr: 0,
      maghrib: 0,
      isha: 0,
    },
    sleepHours: null,
    tasks: [
      { id: `${dateKey}-t1`, text: '', done: false },
      { id: `${dateKey}-t2`, text: '', done: false },
      { id: `${dateKey}-t3`, text: '', done: false },
    ],
  };
}

export function createEmptyWeekData(): WeekData {
  return {
    challengeTitle: '',
    challengeDays: [false, false, false, false, false, false, false],
    reviewGood: '',
    reviewBad: '',
    reviewLesson: '',
  };
}

export function getDayShortAndNumber(dateKey: string): {
  shortDay: string;
  fullDay: string;
  dayNum: string;
  monthIndex: number;
} {
  const d = parseDateKey(dateKey);
  const dow = d.getDay();
  return {
    shortDay: ARABIC_DAYS_SHORT[dow],
    fullDay: ARABIC_DAYS_FULL[dow],
    dayNum: pad2(d.getDate()),
    monthIndex: d.getMonth(),
  };
}
