import React from 'react';
import { Bell, Check } from 'lucide-react';
import type { DayEntry, WeekData } from '../types/planner';
import {
  ARABIC_MONTHS,
  WEEK_ORDINALS,
  formatMonthKey,
  getDayShortAndNumber,
  getMonthWeeks,
} from '../utils/calendar';

interface WeeklyPlannerViewProps {
  year: number;
  monthIndex: number;
  selectedWeekNumber: number;
  onSelectWeekNumber: (weekNumber: number) => void;
  weekStartDay: 6 | 0;
  getDay: (dateKey: string) => DayEntry;
  getWeekData: (monthKey: string, weekNumber: number) => WeekData;
  onUpdateTask: (
    dateKey: string,
    taskIndex: 0 | 1 | 2,
    patch: { text?: string; done?: boolean; reminderTime?: string }
  ) => void;
  onUpdateWeekData: (
    monthKey: string,
    weekNumber: number,
    updater: (prev: WeekData) => WeekData
  ) => void;
}

export const WeeklyPlannerView: React.FC<WeeklyPlannerViewProps> = ({
  year,
  monthIndex,
  selectedWeekNumber,
  onSelectWeekNumber,
  weekStartDay,
  getDay,
  getWeekData,
  onUpdateTask,
  onUpdateWeekData,
}) => {
  const monthKey = formatMonthKey(year, monthIndex);
  const weeks = getMonthWeeks(year, monthIndex, weekStartDay);
  const activeWeek =
    weeks.find((w) => w.weekNumber === selectedWeekNumber) ?? weeks[0];
  const weekData = getWeekData(monthKey, activeWeek.weekNumber);

  const firstDayInfo = getDayShortAndNumber(activeWeek.dates[0]);
  const lastDayInfo = getDayShortAndNumber(activeWeek.dates[6]);

  return (
    <div className="space-y-6">
      {/* Week Header & Selector */}
      <div className="bg-white border border-[#E2E5E2] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#5B645F]">
              صفحة {activeWeek.weekNumber + 1} في الكتيّب · التخطيط الأسبوعي
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-bold text-[#161D1A]">
              {WEEK_ORDINALS[activeWeek.weekNumber - 1]} — {ARABIC_MONTHS[monthIndex]} {year}
            </h1>
            <p className="mt-1 text-xs font-mono tabular-nums text-[#5B645F]">
              من {firstDayInfo.dayNum} {ARABIC_MONTHS[firstDayInfo.monthIndex]} إلى{' '}
              {lastDayInfo.dayNum} {ARABIC_MONTHS[lastDayInfo.monthIndex]}
            </p>
          </div>

          {/* Week switcher segmented buttons */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#F2F4F2] p-1.5 rounded-xl">
            {weeks.map((w) => {
              const active = w.weekNumber === activeWeek.weekNumber;
              return (
                <button
                  key={w.weekNumber}
                  type="button"
                  onClick={() => onSelectWeekNumber(w.weekNumber)}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#14533C] text-white shadow-xs'
                      : 'text-[#434B47] hover:text-[#161D1A] hover:bg-white/70'
                  }`}
                >
                  الأسبوع {w.weekNumber}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 7 Day Columns: 3 Main Tasks per Day */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {activeWeek.dates.map((dateKey) => {
          const entry = getDay(dateKey);
          const { fullDay, dayNum, monthIndex: dMonth } = getDayShortAndNumber(dateKey);
          const isOtherMonth = dMonth !== monthIndex;

          return (
            <div
              key={dateKey}
              className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${
                isOtherMonth
                  ? 'border-[#E6E9E6] bg-[#F8F9F8] opacity-80'
                  : 'border-[#DCE0DC] bg-white'
              }`}
            >
              <div className="flex items-center justify-between border-b border-[#EEF0EE] pb-2">
                <span className="text-sm font-bold text-[#161D1A]">{fullDay}</span>
                <span className="font-mono tabular-nums text-sm font-bold text-[#14533C]">
                  {dayNum}
                </span>
              </div>

              <div className="space-y-2.5 flex-1">
                {([0, 1, 2] as const).map((idx) => {
                  const task = entry.tasks[idx];
                  return (
                    <div key={task.id} className="space-y-1">
                      <div className="flex items-start gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTask(dateKey, idx, { done: !task.done })
                          }
                          aria-label={`إنجاز مهمة ${idx + 1} ليوم ${dayNum}`}
                          className={`mt-0.5 min-h-[28px] min-w-[28px] rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                            task.done
                              ? 'border-[#14533C] bg-[#14533C] text-white'
                              : 'border-[#CBD2CE] bg-white text-transparent hover:border-[#14533C]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <textarea
                          rows={2}
                          value={task.text}
                          onChange={(e) =>
                            onUpdateTask(dateKey, idx, { text: e.target.value })
                          }
                          placeholder={`مهمة ${idx + 1}...`}
                          className={`w-full resize-none rounded-md border border-transparent bg-[#FAFBF9] px-2 py-1 text-xs leading-snug focus:border-[#14533C] focus:bg-white focus:outline-none ${
                            task.done
                              ? 'line-through text-[#7B847F]'
                              : 'text-[#161D1A] placeholder:text-[#98A19C]'
                          }`}
                        />
                      </div>
                      <div className="flex items-center justify-end gap-1">
                        <Bell className="w-3 h-3 text-[#848E89]" />
                        <input
                          type="time"
                          value={task.reminderTime || ''}
                          onChange={(e) =>
                            onUpdateTask(dateKey, idx, {
                              reminderTime: e.target.value || undefined,
                            })
                          }
                          aria-label={`وقت تذكير المهمة ${idx + 1}`}
                          className="rounded border border-[#E5E8E5] bg-white px-1.5 py-0.5 font-mono tabular-nums text-[10px] text-[#434B47]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly Challenge + End of Week Review */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* التحدي الأسبوعي */}
        <section className="lg:col-span-5 bg-white border border-[#E2E5E2] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#161D1A]">التحدي الأسبوعي</h2>
            <span className="text-xs font-mono tabular-nums text-[#5B645F]">
              {weekData.challengeDays.filter(Boolean).length}/7 أيام
            </span>
          </div>

          <input
            type="text"
            value={weekData.challengeTitle}
            onChange={(e) =>
              onUpdateWeekData(monthKey, activeWeek.weekNumber, (prev) => ({
                ...prev,
                challengeTitle: e.target.value,
              }))
            }
            placeholder="حدد تحدياً واحداً مركّزاً لهذا الأسبوع..."
            className="w-full min-h-[44px] rounded-xl border border-[#D8DCD8] bg-[#FAFBF9] px-3.5 text-sm text-[#161D1A] placeholder:text-[#848E89] focus:border-[#14533C] focus:bg-white focus:outline-none"
          />

          <div className="grid grid-cols-7 gap-2 pt-1">
            {activeWeek.dates.map((dk, idx) => {
              const { shortDay } = getDayShortAndNumber(dk);
              const done = weekData.challengeDays[idx];
              return (
                <button
                  key={dk}
                  type="button"
                  onClick={() =>
                    onUpdateWeekData(monthKey, activeWeek.weekNumber, (prev) => {
                      const next = [...prev.challengeDays] as WeekData['challengeDays'];
                      next[idx] = !next[idx];
                      return { ...prev, challengeDays: next };
                    })
                  }
                  className="flex flex-col items-center gap-1.5"
                >
                  <span
                    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-colors ${
                      done
                        ? 'border-[#14533C] bg-[#14533C] text-white'
                        : 'border-[#CBD2CE] bg-white text-[#7B847F] hover:border-[#14533C]'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4" /> : idx + 1}
                  </span>
                  <span className="text-[11px] text-[#5B645F]">{shortDay}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* مراجعة نهاية الأسبوع: الجيد / السيئ / الدرس */}
        <section className="lg:col-span-7 bg-white border border-[#E2E5E2] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#161D1A]">مراجعة نهاية الأسبوع</h2>
            <span className="text-xs text-[#5B645F]">خلاصة سريعة لتعديل المسار</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#14533C] mb-1.5">
                الجيد
              </label>
              <textarea
                rows={4}
                value={weekData.reviewGood}
                onChange={(e) =>
                  onUpdateWeekData(monthKey, activeWeek.weekNumber, (prev) => ({
                    ...prev,
                    reviewGood: e.target.value,
                  }))
                }
                placeholder="ما الذي سار بشكل ممتاز؟"
                className="w-full rounded-xl border border-[#D8DCD8] bg-[#FAFBF9] p-3 text-xs text-[#161D1A] placeholder:text-[#848E89] focus:border-[#14533C] focus:bg-white focus:outline-none leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-800 mb-1.5">
                السيئ
              </label>
              <textarea
                rows={4}
                value={weekData.reviewBad}
                onChange={(e) =>
                  onUpdateWeekData(monthKey, activeWeek.weekNumber, (prev) => ({
                    ...prev,
                    reviewBad: e.target.value,
                  }))
                }
                placeholder="ما العقبات أو التشتت؟"
                className="w-full rounded-xl border border-[#D8DCD8] bg-[#FAFBF9] p-3 text-xs text-[#161D1A] placeholder:text-[#848E89] focus:border-[#14533C] focus:bg-white focus:outline-none leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#161D1A] mb-1.5">
                الدرس
              </label>
              <textarea
                rows={4}
                value={weekData.reviewLesson}
                onChange={(e) =>
                  onUpdateWeekData(monthKey, activeWeek.weekNumber, (prev) => ({
                    ...prev,
                    reviewLesson: e.target.value,
                  }))
                }
                placeholder="ما التعديل للأسبوع القادم؟"
                className="w-full rounded-xl border border-[#D8DCD8] bg-[#FAFBF9] p-3 text-xs text-[#161D1A] placeholder:text-[#848E89] focus:border-[#14533C] focus:bg-white focus:outline-none leading-relaxed"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
