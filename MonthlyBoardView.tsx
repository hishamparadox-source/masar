import React from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { DayEntry, HabitDefinition, PrayerKey } from '../types/planner';
import {
  ARABIC_MONTHS,
  PRAYER_LABELS,
  formatDateKey,
  formatMonthKey,
  getDayShortAndNumber,
  getDaysInMonth,
} from '../utils/calendar';
import { SleepCurveColumn } from './SleepCurveColumn';

interface MonthlyBoardViewProps {
  year: number;
  monthIndex: number;
  onChangeMonth: (year: number, monthIndex: number) => void;
  habits: HabitDefinition[];
  getDay: (dateKey: string) => DayEntry;
  monthSummary: string;
  onSetMonthSummary: (monthKey: string, summary: string) => void;
  onToggleHabit: (dateKey: string, habitId: string) => void;
  onCyclePrayer: (dateKey: string, prayer: PrayerKey) => void;
  onSetSleepHours: (dateKey: string, hours: number | null) => void;
  onSetHighlight: (dateKey: string, highlight: string) => void;
  onJumpToDay: (dateKey: string) => void;
}

const ROW_HEIGHT = 42;

export const MonthlyBoardView: React.FC<MonthlyBoardViewProps> = ({
  year,
  monthIndex,
  onChangeMonth,
  habits,
  getDay,
  monthSummary,
  onSetMonthSummary,
  onToggleHabit,
  onCyclePrayer,
  onSetSleepHours,
  onSetHighlight,
  onJumpToDay,
}) => {
  const monthKey = formatMonthKey(year, monthIndex);
  const days = getDaysInMonth(year, monthIndex);
  const todayKey = formatDateKey(new Date());

  const stepMonth = (delta: number) => {
    const d = new Date(year, monthIndex + delta, 1);
    onChangeMonth(d.getFullYear(), d.getMonth());
  };

  const sleepValues = days.map((dk) => getDay(dk).sleepHours);

  return (
    <div className="space-y-6">
      {/* Month Header Control Bar */}
      <div className="bg-white border border-[#E2E5E2] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#5B645F]">
            الصفحة الأولى في الكتيّب · اللوحة الشهرية الجامعة
          </p>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold text-[#161D1A]">
            {ARABIC_MONTHS[monthIndex]} {year}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            aria-label="الشهر السابق"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#D8DCD8] bg-white text-[#161D1A] hover:bg-[#F4F5F3]"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              const now = new Date();
              onChangeMonth(now.getFullYear(), now.getMonth());
            }}
            className="min-h-[44px] px-4 rounded-lg border border-[#D8DCD8] bg-white text-sm font-medium text-[#161D1A] hover:bg-[#F4F5F3] whitespace-nowrap"
          >
            الشهر الحالي
          </button>
          <button
            type="button"
            onClick={() => stepMonth(1)}
            aria-label="الشهر التالي"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#D8DCD8] bg-white text-[#161D1A] hover:bg-[#F4F5F3]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main RTL Monthly Table with Aligned Sleep Curve */}
      <div className="bg-white border border-[#E2E5E2] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-[#EEF1EE] border-b border-[#D8DCD8] text-[#161D1A]">
                <th className="py-2.5 px-2 text-right font-semibold border-l border-[#DCE0DC] whitespace-nowrap w-[76px]">
                  اليوم
                </th>
                <th className="py-2.5 px-3 text-right font-semibold border-l border-[#DCE0DC] min-w-[200px]">
                  أبرز ما حدث في هذا اليوم
                </th>
                <th
                  colSpan={habits.length}
                  className="py-2.5 px-2 text-center font-semibold border-l border-[#DCE0DC]"
                >
                  <div className="flex flex-col items-center">
                    <span>العادات</span>
                  </div>
                </th>
                <th
                  colSpan={5}
                  className="py-2.5 px-2 text-center font-semibold border-l border-[#DCE0DC]"
                >
                  الصلوات
                </th>
                <th className="py-2.5 px-2 text-center font-semibold border-l border-[#DCE0DC] w-[66px] whitespace-nowrap">
                  النوم (س)
                </th>
                <th className="py-1.5 px-2 text-center font-semibold w-[132px]">
                  <div>منحنى النوم</div>
                  <div
                    className="mt-1 flex items-center justify-between px-1.5 font-mono tabular-nums text-[10px] font-normal text-[#5B645F]"
                    dir="ltr"
                  >
                    <span>4</span>
                    <span>6</span>
                    <span>8</span>
                    <span>10</span>
                  </div>
                </th>
              </tr>
              <tr className="bg-[#F6F8F6] border-b border-[#D8DCD8] text-[11px] text-[#434B47]">
                <th className="py-1.5 px-2 border-l border-[#DCE0DC] font-normal text-right">
                  تاريخ
                </th>
                <th className="py-1.5 px-3 border-l border-[#DCE0DC] font-normal text-right">
                  تدوين مختصر
                </th>
                {habits.map((h) => (
                  <th
                    key={h.id}
                    title={h.name}
                    className="py-1.5 px-1.5 border-l border-[#DCE0DC] font-medium text-center whitespace-nowrap max-w-[68px] truncate"
                  >
                    {h.shortLabel}
                  </th>
                ))}
                {PRAYER_LABELS.map((p) => (
                  <th
                    key={p.key}
                    title={p.name}
                    className="py-1.5 px-1 border-l border-[#DCE0DC] font-medium text-center w-[28px]"
                  >
                    {p.short}
                  </th>
                ))}
                <th className="py-1.5 px-2 border-l border-[#DCE0DC] font-normal text-center">
                  ساعات
                </th>
                <th className="py-1.5 px-2 font-normal text-center text-[10px] text-[#5B645F]">
                  خط متابعة النوم
                </th>
              </tr>
            </thead>
            <tbody>
              {days.map((dateKey, rowIdx) => {
                const entry = getDay(dateKey);
                const { shortDay, dayNum } = getDayShortAndNumber(dateKey);
                const isToday = dateKey === todayKey;
                const isFriday = shortDay === 'جمع';

                return (
                  <tr
                    key={dateKey}
                    style={{ height: `${ROW_HEIGHT}px` }}
                    className={`border-b border-[#E8EBE8] transition-colors ${
                      isToday
                        ? 'bg-[#EEF5F1]'
                        : isFriday
                        ? 'bg-[#FAFBF9]'
                        : 'hover:bg-[#F9FAF8]'
                    }`}
                  >
                    {/* اليوم + التاريخ */}
                    <td className="px-2 border-l border-[#E2E5E2] whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onJumpToDay(dateKey)}
                        title="فتح في التدوين السريع"
                        className="w-full flex items-center justify-between gap-1.5 text-right hover:text-[#14533C]"
                      >
                        <span className="font-mono tabular-nums font-bold text-[#161D1A]">
                          {dayNum}
                        </span>
                        <span className="text-[11px] text-[#5B645F]">{shortDay}</span>
                      </button>
                    </td>

                    {/* أبرز ما حدث */}
                    <td className="px-2 border-l border-[#E2E5E2]">
                      <input
                        type="text"
                        value={entry.highlight}
                        onChange={(e) => onSetHighlight(dateKey, e.target.value)}
                        placeholder="—"
                        className="w-full h-8 bg-transparent text-xs text-[#161D1A] placeholder:text-[#B4BCB8] focus:outline-none focus:bg-white focus:px-1.5 rounded"
                      />
                    </td>

                    {/* العادات */}
                    {habits.map((habit) => {
                      const done = Boolean(entry.habits[habit.id]);
                      return (
                        <td
                          key={habit.id}
                          className="p-0 border-l border-[#E2E5E2] text-center"
                        >
                          <button
                            type="button"
                            onClick={() => onToggleHabit(dateKey, habit.id)}
                            aria-label={`${habit.name} يوم ${dayNum}`}
                            className="w-full h-[40px] flex items-center justify-center"
                          >
                            <span
                              className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                                done
                                  ? 'border-[#14533C] bg-[#14533C] text-white'
                                  : 'border-[#CBD2CE] bg-white text-transparent hover:border-[#14533C]'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          </button>
                        </td>
                      );
                    })}

                    {/* الصلوات الخمس */}
                    {PRAYER_LABELS.map((p) => {
                      const st = entry.prayers[p.key] ?? 0;
                      return (
                        <td
                          key={p.key}
                          className="p-0 border-l border-[#E2E5E2] text-center"
                        >
                          <button
                            type="button"
                            onClick={() => onCyclePrayer(dateKey, p.key)}
                            title={`${p.name}: ${
                              st === 1 ? 'في وقتها' : st === 2 ? 'قضاء' : 'غير مسجلة'
                            }`}
                            className={`w-full h-[40px] flex items-center justify-center font-mono text-xs font-bold transition-colors ${
                              st === 1
                                ? 'bg-[#E9F3EE] text-[#14533C]'
                                : st === 2
                                ? 'bg-amber-50 text-amber-800'
                                : 'text-[#B5BDB8] hover:bg-[#F4F5F3]'
                            }`}
                          >
                            {st === 1 ? '✓' : st === 2 ? '◐' : '·'}
                          </button>
                        </td>
                      );
                    })}

                    {/* ساعات النوم */}
                    <td className="px-1 border-l border-[#E2E5E2] text-center">
                      <input
                        type="number"
                        min={0}
                        max={16}
                        step={0.5}
                        value={entry.sleepHours ?? ''}
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (raw === '') {
                            onSetSleepHours(dateKey, null);
                          } else {
                            const num = Number(raw);
                            if (!Number.isNaN(num) && num >= 0 && num <= 16) {
                              onSetSleepHours(dateKey, num);
                            }
                          }
                        }}
                        placeholder="—"
                        className="w-14 h-7 text-center font-mono tabular-nums text-xs rounded border border-transparent hover:border-[#D8DCD8] focus:border-[#14533C] focus:bg-white bg-transparent focus:outline-none"
                      />
                    </td>

                    {/* منحنى النوم الممتد على طول الجدول */}
                    {rowIdx === 0 && (
                      <td
                        rowSpan={days.length}
                        className="p-0 align-top bg-[#FAFBF9]"
                      >
                        <SleepCurveColumn
                          sleepValues={sleepValues}
                          rowHeightPx={ROW_HEIGHT}
                        />
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ملخص أحداث الشهر */}
      <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="text-base font-bold text-[#161D1A]">ملخص أحداث الشهر</h2>
          <span className="text-xs text-[#5B645F]">
            يظهر في أسفل الصفحة الأولى من ملف الـ PDF
          </span>
        </div>
        <textarea
          rows={3}
          value={monthSummary}
          onChange={(e) => onSetMonthSummary(monthKey, e.target.value)}
          placeholder="دوّن أهم محطات هذا الشهر، الإنجازات الكبرى، وخلاصة التجربة..."
          className="w-full rounded-xl border border-[#D8DCD8] bg-[#FAFBF9] p-3.5 text-sm text-[#161D1A] placeholder:text-[#848E89] focus:border-[#14533C] focus:bg-white focus:outline-none leading-relaxed"
        />
      </section>
    </div>
  );
};
