import React from 'react';
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  Moon,
  Plus,
} from 'lucide-react';
import type { DayEntry, HabitDefinition, PrayerKey, WeekData } from '../types/planner';
import {
  ARABIC_MONTHS,
  PRAYER_LABELS,
  formatDateKey,
  formatMonthKey,
  getDayShortAndNumber,
  getMonthWeeks,
  parseDateKey,
} from '../utils/calendar';

interface QuickDailyViewProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  habits: HabitDefinition[];
  dayEntry: DayEntry;
  weekStartDay: 6 | 0;
  getWeekData: (monthKey: string, weekNumber: number) => WeekData;
  onToggleHabit: (dateKey: string, habitId: string) => void;
  onCyclePrayer: (dateKey: string, prayer: PrayerKey) => void;
  onSetSleepHours: (dateKey: string, hours: number | null) => void;
  onSetHighlight: (dateKey: string, highlight: string) => void;
  onUpdateTask: (
    dateKey: string,
    taskIndex: 0 | 1 | 2,
    patch: { text?: string; done?: boolean; reminderTime?: string }
  ) => void;
  onToggleChallengeDay: (monthKey: string, weekNumber: number, dayIdx: number) => void;
}

const SLEEP_PRESETS = [5, 6, 7, 7.5, 8, 9];

export const QuickDailyView: React.FC<QuickDailyViewProps> = ({
  selectedDate,
  onSelectDate,
  habits,
  dayEntry,
  weekStartDay,
  getWeekData,
  onToggleHabit,
  onCyclePrayer,
  onSetSleepHours,
  onSetHighlight,
  onUpdateTask,
  onToggleChallengeDay,
}) => {
  const dateObj = parseDateKey(selectedDate);
  const { fullDay, dayNum, monthIndex } = getDayShortAndNumber(selectedDate);
  const year = dateObj.getFullYear();
  const monthKey = formatMonthKey(year, monthIndex);
  const todayKey = formatDateKey(new Date());

  // Locate current day's week in the month for Challenge integration
  const weeks = getMonthWeeks(year, monthIndex, weekStartDay);
  const foundWeek = weeks.find((w) => w.dates.includes(selectedDate));
  const weekNumber = foundWeek?.weekNumber ?? 1;
  const dayInWeekIdx = foundWeek ? foundWeek.dates.indexOf(selectedDate) : 0;
  const weekData = getWeekData(monthKey, weekNumber);

  const shiftDate = (delta: number) => {
    const d = parseDateKey(selectedDate);
    d.setDate(d.getDate() + delta);
    onSelectDate(formatDateKey(d));
  };

  const completedPrayers = PRAYER_LABELS.filter((p) => dayEntry.prayers[p.key] > 0).length;
  const completedHabits = habits.filter((h) => dayEntry.habits[h.id]).length;
  const completedTasks = dayEntry.tasks.filter((t) => t.done).length;

  const sectionsLogged =
    (dayEntry.highlight.trim() ? 1 : 0) +
    (completedPrayers > 0 ? 1 : 0) +
    (completedHabits > 0 ? 1 : 0) +
    (dayEntry.sleepHours !== null ? 1 : 0);

  return (
    <div className="space-y-6">
      {/* Date Navigation & 5-Min Quick Summary Bar */}
      <div className="bg-white border border-[#E2E5E2] rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#5B645F]">
              التدوين اليومي السريع · أقل من 5 دقائق
            </p>
            <div className="mt-1 flex items-baseline gap-3">
              <h1 className="text-xl sm:text-2xl font-bold text-[#161D1A]">
                {fullDay} {dayNum} {ARABIC_MONTHS[monthIndex]} {year}
              </h1>
              {selectedDate === todayKey && (
                <span className="text-xs font-semibold text-[#14533C]">· اليوم</span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5B645F] tabular-nums">
              <span>الصلوات: {completedPrayers}/5</span>
              <span aria-hidden="true">·</span>
              <span>العادات: {completedHabits}/{habits.length}</span>
              <span aria-hidden="true">·</span>
              <span>المهام: {completedTasks}/3</span>
              <span aria-hidden="true">·</span>
              <span>اكتمال السجل: {sectionsLogged}/4</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              aria-label="اليوم السابق"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#D8DCD8] bg-white text-[#161D1A] hover:bg-[#F4F5F3] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(todayKey)}
              className="min-h-[44px] px-4 rounded-lg border border-[#D8DCD8] bg-white text-sm font-medium text-[#161D1A] hover:bg-[#F4F5F3] transition-colors whitespace-nowrap"
            >
              اليوم
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) onSelectDate(e.target.value);
              }}
              aria-label="اختيار التاريخ"
              className="min-h-[44px] px-3 rounded-lg border border-[#D8DCD8] bg-white text-sm font-mono tabular-nums text-[#161D1A]"
            />
            <button
              type="button"
              onClick={() => shiftDate(1)}
              aria-label="اليوم التالي"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#D8DCD8] bg-white text-[#161D1A] hover:bg-[#F4F5F3] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-column responsive layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right Column (RTL): Highlight + Prayers + Sleep */}
        <div className="lg:col-span-7 space-y-6">
          {/* أبرز ما حدث اليوم */}
          <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="text-base font-bold text-[#161D1A]">
                أبرز ما حدث في هذا اليوم
              </h2>
              <span className="text-xs text-[#5B645F]">جملة واحدة مختصرة</span>
            </div>
            <input
              type="text"
              value={dayEntry.highlight}
              onChange={(e) => onSetHighlight(selectedDate, e.target.value)}
              placeholder="اكتب أبرز إنجاز أو موقف أو فكرة من يومك..."
              className="w-full min-h-[48px] rounded-xl border border-[#D8DCD8] bg-[#FAFBF9] px-4 py-2.5 text-sm text-[#161D1A] placeholder:text-[#848E89] focus:border-[#14533C] focus:bg-white focus:outline-none transition-colors"
            />
          </section>

          {/* متابعة الصلوات الخمس */}
          <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-[#161D1A]">الصلوات الخمس</h2>
              <span className="text-xs text-[#5B645F]">
                انقر للتبديل: غير مسجلة · في وقتها (✓) · قضاء (◐)
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {PRAYER_LABELS.map((prayer) => {
                const state = dayEntry.prayers[prayer.key] ?? 0;
                const isDone = state === 1;
                const isLate = state === 2;
                return (
                  <button
                    key={prayer.key}
                    type="button"
                    onClick={() => onCyclePrayer(selectedDate, prayer.key)}
                    className={`min-h-[60px] flex flex-col items-center justify-center gap-1 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                      isDone
                        ? 'border-[#14533C] bg-[#14533C] text-white'
                        : isLate
                        ? 'border-amber-600 bg-amber-50 text-amber-900'
                        : 'border-[#DCE0DC] bg-[#FAFBF9] text-[#2C3530] hover:bg-[#F0F2F0]'
                    }`}
                  >
                    <span>{prayer.name}</span>
                    <span className="text-[11px] font-normal">
                      {isDone ? '✓ في وقتها' : isLate ? '◐ قضاء' : 'غير مسجلة'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ساعات النوم */}
          <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Moon className="w-4 h-4 text-[#14533C]" />
                <h2 className="text-base font-bold text-[#161D1A]">ساعات النوم</h2>
              </div>
              <span className="text-xs text-[#5B645F]">ينعكس فوراً في منحنى الصفحة الأولى</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const current = dayEntry.sleepHours ?? 7;
                    onSetSleepHours(selectedDate, Math.max(0, Number((current - 0.5).toFixed(1))));
                  }}
                  aria-label="إنقاص نصف ساعة"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#D8DCD8] bg-white text-[#161D1A] hover:bg-[#F4F5F3]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="min-w-[84px] text-center font-mono tabular-nums text-2xl font-bold text-[#161D1A]">
                  {dayEntry.sleepHours !== null ? `${dayEntry.sleepHours} س` : '—'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const current = dayEntry.sleepHours ?? 6.5;
                    onSetSleepHours(selectedDate, Math.min(14, Number((current + 0.5).toFixed(1))));
                  }}
                  aria-label="زيادة نصف ساعة"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#D8DCD8] bg-white text-[#161D1A] hover:bg-[#F4F5F3]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SLEEP_PRESETS.map((preset) => {
                  const active = dayEntry.sleepHours === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onSetSleepHours(selectedDate, preset)}
                      className={`min-h-[40px] min-w-[44px] px-3 rounded-lg border font-mono tabular-nums text-sm font-medium transition-colors ${
                        active
                          ? 'border-[#14533C] bg-[#14533C] text-white'
                          : 'border-[#DCE0DC] bg-[#FAFBF9] text-[#2C3530] hover:bg-[#F0F2F0]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
                {dayEntry.sleepHours !== null && (
                  <button
                    type="button"
                    onClick={() => onSetSleepHours(selectedDate, null)}
                    className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-[#5B645F] hover:text-[#161D1A] hover:bg-[#F0F2F0]"
                  >
                    مسح
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Left Column (RTL): Habits + 3 Main Tasks + Weekly Challenge */}
        <div className="lg:col-span-5 space-y-6">
          {/* العادات اليومية */}
          <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-[#161D1A]">العادات اليومية</h2>
              <span className="text-xs font-mono tabular-nums text-[#5B645F]">
                {completedHabits}/{habits.length}
              </span>
            </div>
            <div className="divide-y divide-[#EEF0EE]">
              {habits.map((habit) => {
                const checked = Boolean(dayEntry.habits[habit.id]);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => onToggleHabit(selectedDate, habit.id)}
                    className="w-full min-h-[48px] py-2.5 flex items-center justify-between gap-3 text-right transition-colors hover:bg-[#FAFBF9] px-2 rounded-lg"
                  >
                    <span
                      className={`text-sm font-medium ${
                        checked ? 'text-[#14533C] font-semibold' : 'text-[#2C3530]'
                      }`}
                    >
                      {habit.name}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
                        checked
                          ? 'border-[#14533C] bg-[#14533C] text-white'
                          : 'border-[#CBD2CE] bg-white text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* المهام الثلاث الأساسية لليوم */}
          <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-[#161D1A]">المهام الثلاث الأساسية</h2>
              <span className="text-xs text-[#5B645F]">مع تذكير اختياري</span>
            </div>
            <div className="space-y-3">
              {([0, 1, 2] as const).map((idx) => {
                const task = dayEntry.tasks[idx];
                return (
                  <div
                    key={task.id}
                    className="flex flex-col gap-2 rounded-xl border border-[#E5E8E5] bg-[#FAFBF9] p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateTask(selectedDate, idx, { done: !task.done })
                        }
                        aria-label={`تبديل حالة المهمة ${idx + 1}`}
                        className={`min-h-[40px] min-w-[40px] rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
                          task.done
                            ? 'border-[#14533C] bg-[#14533C] text-white'
                            : 'border-[#CBD2CE] bg-white text-transparent hover:border-[#14533C]'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <input
                        type="text"
                        value={task.text}
                        onChange={(e) =>
                          onUpdateTask(selectedDate, idx, { text: e.target.value })
                        }
                        placeholder={`المهمة الأساسية ${idx + 1}...`}
                        className={`flex-1 min-h-[40px] bg-transparent text-sm focus:outline-none ${
                          task.done
                            ? 'line-through text-[#7B847F]'
                            : 'text-[#161D1A] placeholder:text-[#8B948F]'
                        }`}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 pr-12 text-xs text-[#5B645F]">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <Bell className="w-3.5 h-3.5 text-[#14533C]" />
                        <span>تذكير:</span>
                        <input
                          type="time"
                          value={task.reminderTime || ''}
                          onChange={(e) =>
                            onUpdateTask(selectedDate, idx, {
                              reminderTime: e.target.value || undefined,
                            })
                          }
                          className="rounded border border-[#D8DCD8] bg-white px-2 py-1 font-mono tabular-nums text-xs text-[#161D1A]"
                        />
                      </label>
                      {task.reminderTime && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTask(selectedDate, idx, { reminderTime: undefined })
                          }
                          className="inline-flex items-center gap-1 text-[11px] text-[#5B645F] hover:text-[#161D1A]"
                        >
                          <Clock className="w-3 h-3" />
                          <span>إلغاء</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* التحدي الأسبوعي لليوم */}
          <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-[#5B645F]">تحدي الأسبوع {weekNumber}</p>
                <p className="mt-1 text-sm font-semibold text-[#161D1A] truncate">
                  {weekData.challengeTitle.trim() || 'لم يُحدد تحدٍ لهذا الأسبوع بعد'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleChallengeDay(monthKey, weekNumber, dayInWeekIdx)}
                className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  weekData.challengeDays[dayInWeekIdx]
                    ? 'border-[#14533C] bg-[#14533C] text-white'
                    : 'border-[#D8DCD8] bg-[#FAFBF9] text-[#2C3530] hover:bg-[#F0F2F0]'
                }`}
              >
                {weekData.challengeDays[dayInWeekIdx] ? '✓ أُنجز اليوم' : 'تسجيل اليوم'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
