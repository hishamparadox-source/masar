import React from 'react';
import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import type { DayEntry, HabitDefinition } from '../types/planner';
import {
  ARABIC_MONTHS,
  PRAYER_LABELS,
  WEEK_ORDINALS,
  formatMonthKey,
  getDayShortAndNumber,
  getDaysInMonth,
  getMonthWeeks,
} from '../utils/calendar';
import type { WeekData } from '../types/planner';
import { SleepCurveColumn } from './SleepCurveColumn';

interface PrintBookletViewProps {
  year: number;
  monthIndex: number;
  onChangeMonth: (year: number, monthIndex: number) => void;
  weekStartDay: 6 | 0;
  habits: HabitDefinition[];
  getDay: (dateKey: string) => DayEntry;
  monthSummary: string;
  getWeekData: (monthKey: string, weekNumber: number) => WeekData;
}

const PRINT_ROW_HEIGHT = 16.5;

export const PrintBookletView: React.FC<PrintBookletViewProps> = ({
  year,
  monthIndex,
  onChangeMonth,
  weekStartDay,
  habits,
  getDay,
  monthSummary,
  getWeekData,
}) => {
  const monthKey = formatMonthKey(year, monthIndex);
  const days = getDaysInMonth(year, monthIndex);
  const weeks = getMonthWeeks(year, monthIndex, weekStartDay);
  const totalPages = 1 + weeks.length;
  const sleepValues = days.map((dk) => getDay(dk).sleepHours);

  const stepMonth = (delta: number) => {
    const d = new Date(year, monthIndex + delta, 1);
    onChangeMonth(d.getFullYear(), d.getMonth());
  };

  return (
    <div className="space-y-6">
      {/* Screen-only Print Controls */}
      <div className="no-print bg-white border border-[#E2E5E2] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#5B645F]">
            معاينة كتيّب PDF الجاهز للطباعة · A4 أفقي (Landscape)
          </p>
          <h1 className="mt-1 text-xl font-bold text-[#161D1A]">
            كتيّب {ARABIC_MONTHS[monthIndex]} {year} ({totalPages} صفحات)
          </h1>
          <p className="mt-1 text-xs text-[#5B645F]">
            عند الحفظ كملف PDF من نافذة الطباعة، تأكد من تفعيل خيار «خلفيات الرسوم» واختيار الاتجاه «أفقي».
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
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
            onClick={() => stepMonth(1)}
            aria-label="الشهر التالي"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#D8DCD8] bg-white text-[#161D1A] hover:bg-[#F4F5F3]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#14533C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E6B52] transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة / حفظ PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Booklet Pages (Page 1 Monthly + Pages 2..N Weekly) */}
      <div className="print-only-container space-y-6">
        {/* ==================== PAGE 1: اللوحة الشهرية الجامعة ==================== */}
        <div className="print-page-wrapper overflow-x-auto">
          <section className="a4-landscape-sheet mx-auto rounded-xl border border-[#D4D8D4] p-3.5 shadow-sm flex flex-col justify-between">
            {/* Page 1 Header */}
            <header className="flex items-center justify-between border-b-2 border-[#161D1A] pb-1.5 mb-1.5">
              <div className="flex items-baseline gap-3">
                <h2
                  className="text-lg font-bold text-[#161D1A]"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {ARABIC_MONTHS[monthIndex]} {year}
                </h2>
                <span className="text-[11px] font-medium text-[#434B47]">
                  اللوحة الشهرية الجامعة — التدوين اليومي السريع
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-[#434B47]">
                <span>الصلوات: ✓ في وقتها · ◐ قضاء</span>
                <span aria-hidden="true">|</span>
                <span>النوم: مقياس 4–10 ساعات</span>
              </div>
            </header>

            {/* Page 1 Daily Table + Sleep Curve */}
            <div className="flex-1 overflow-hidden">
              <table className="w-full border-collapse text-[9.5px] leading-none">
                <thead>
                  <tr className="bg-[#EEF1EE] border-y border-[#9BA49F] text-[#161D1A]">
                    <th className="py-1 px-1.5 text-right font-bold border-l border-[#C5CCC8] w-[54px]">
                      اليوم
                    </th>
                    <th className="py-1 px-2 text-right font-bold border-l border-[#C5CCC8]">
                      أبرز ما حدث في هذا اليوم
                    </th>
                    <th
                      colSpan={habits.length}
                      className="py-1 px-1 text-center font-bold border-l border-[#C5CCC8]"
                    >
                      العادات
                    </th>
                    <th
                      colSpan={5}
                      className="py-1 px-1 text-center font-bold border-l border-[#C5CCC8]"
                    >
                      الصلوات
                    </th>
                    <th className="py-1 px-1 text-center font-bold border-l border-[#C5CCC8] w-[34px]">
                      النوم
                    </th>
                    <th className="py-0.5 px-1 text-center font-bold w-[104px]">
                      <div>منحنى النوم</div>
                    </th>
                  </tr>
                  <tr className="bg-[#F6F8F6] border-b border-[#B7BFB9] text-[8.5px] text-[#434B47]">
                    <th className="py-0.5 px-1.5 border-l border-[#C5CCC8] text-right font-normal">
                      التاريخ
                    </th>
                    <th className="py-0.5 px-2 border-l border-[#C5CCC8] text-right font-normal">
                      محطة / إنجاز
                    </th>
                    {habits.map((h) => (
                      <th
                        key={h.id}
                        className="py-0.5 px-1 border-l border-[#C5CCC8] text-center font-semibold max-w-[44px] truncate"
                      >
                        {h.shortLabel}
                      </th>
                    ))}
                    {PRAYER_LABELS.map((p) => (
                      <th
                        key={p.key}
                        className="py-0.5 px-0.5 border-l border-[#C5CCC8] text-center font-semibold w-[18px]"
                      >
                        {p.short}
                      </th>
                    ))}
                    <th className="py-0.5 px-1 border-l border-[#C5CCC8] text-center font-normal">
                      س
                    </th>
                    <th className="py-0.5 px-1 text-center font-mono text-[8px]" dir="ltr">
                      <div className="flex justify-between px-1.5">
                        <span>4</span>
                        <span>6</span>
                        <span>8</span>
                        <span>10</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {days.map((dateKey, rowIdx) => {
                    const entry = getDay(dateKey);
                    const { shortDay, dayNum } = getDayShortAndNumber(dateKey);
                    const isFriday = shortDay === 'جمع';
                    return (
                      <tr
                        key={dateKey}
                        style={{ height: `${PRINT_ROW_HEIGHT}px` }}
                        className={`border-b border-[#DDE1DD] ${
                          isFriday ? 'bg-[#F6F8F6]' : ''
                        }`}
                      >
                        <td className="px-1.5 border-l border-[#C5CCC8] whitespace-nowrap">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono tabular-nums font-bold text-[#161D1A]">
                              {dayNum}
                            </span>
                            <span className="text-[8.5px] text-[#5B645F]">{shortDay}</span>
                          </div>
                        </td>
                        <td className="px-2 border-l border-[#C5CCC8] max-w-[260px] truncate text-[#161D1A]">
                          {entry.highlight}
                        </td>
                        {habits.map((h) => {
                          const done = Boolean(entry.habits[h.id]);
                          return (
                            <td
                              key={h.id}
                              className="border-l border-[#DDE1DD] text-center"
                            >
                              <span
                                className={`inline-flex items-center justify-center w-3 h-3 rounded-[2px] border text-[8px] font-bold ${
                                  done
                                    ? 'border-[#14533C] bg-[#14533C] text-white'
                                    : 'border-[#BFC7C2] bg-white text-transparent'
                                }`}
                              >
                                ✓
                              </span>
                            </td>
                          );
                        })}
                        {PRAYER_LABELS.map((p) => {
                          const st = entry.prayers[p.key] ?? 0;
                          return (
                            <td
                              key={p.key}
                              className="border-l border-[#DDE1DD] text-center font-mono text-[9px] font-bold"
                            >
                              {st === 1 ? (
                                <span className="text-[#14533C]">✓</span>
                              ) : st === 2 ? (
                                <span className="text-amber-800">◐</span>
                              ) : (
                                <span className="text-[#D4D8D4]">·</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="px-1 border-l border-[#C5CCC8] text-center font-mono tabular-nums text-[9px] text-[#161D1A]">
                          {entry.sleepHours !== null ? entry.sleepHours : ''}
                        </td>
                        {rowIdx === 0 && (
                          <td
                            rowSpan={days.length}
                            className="p-0 align-top bg-[#FAFBF9]"
                          >
                            <SleepCurveColumn
                              sleepValues={sleepValues}
                              rowHeightPx={PRINT_ROW_HEIGHT}
                              compact
                            />
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bottom Monthly Summary Box */}
            <div className="mt-1.5 border border-[#B7BFB9] rounded-lg px-3 py-1.5 bg-[#FAFBF9] min-h-[54px]">
              <div className="text-[9.5px] font-bold text-[#14533C] mb-0.5">
                ملخص أحداث الشهر وأهم المحطات:
              </div>
              <p className="text-[9.5px] text-[#161D1A] leading-snug whitespace-pre-wrap">
                {monthSummary || ' '}
              </p>
            </div>

            {/* Page 1 Footer */}
            <footer className="mt-1 flex items-center justify-between text-[8.5px] text-[#5B645F]">
              <span>كتيّب التتبع والتخطيط الشهري والأسبوعي</span>
              <span className="font-mono tabular-nums">
                صفحة 1 من {totalPages}
              </span>
            </footer>
          </section>
        </div>

        {/* ==================== PAGES 2..N: صفحات التخطيط الأسبوعي ==================== */}
        {weeks.map((week, wIdx) => {
          const weekData = getWeekData(monthKey, week.weekNumber);
          const firstInfo = getDayShortAndNumber(week.dates[0]);
          const lastInfo = getDayShortAndNumber(week.dates[6]);

          return (
            <div key={week.weekNumber} className="print-page-wrapper overflow-x-auto">
              <section className="a4-landscape-sheet mx-auto rounded-xl border border-[#D4D8D4] p-4 shadow-sm flex flex-col justify-between">
                {/* Weekly Page Header */}
                <header className="flex items-center justify-between border-b-2 border-[#161D1A] pb-2 mb-3">
                  <div className="flex items-baseline gap-3">
                    <h2
                      className="text-lg font-bold text-[#161D1A]"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {WEEK_ORDINALS[wIdx]} — {ARABIC_MONTHS[monthIndex]} {year}
                    </h2>
                    <span className="text-[11px] font-mono tabular-nums text-[#5B645F]">
                      {firstInfo.dayNum} {ARABIC_MONTHS[firstInfo.monthIndex]} – {lastInfo.dayNum}{' '}
                      {ARABIC_MONTHS[lastInfo.monthIndex]}
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-[#434B47]">
                    المهام الثلاث الأساسية · التحدي الأسبوعي · المراجعة
                  </span>
                </header>

                {/* 7 Horizontal Day Columns */}
                <div className="grid grid-cols-7 gap-2 flex-1 min-h-0">
                  {week.dates.map((dk) => {
                    const entry = getDay(dk);
                    const { fullDay, dayNum, monthIndex: dMonth } =
                      getDayShortAndNumber(dk);
                    const isOther = dMonth !== monthIndex;
                    return (
                      <div
                        key={dk}
                        className={`rounded-lg border p-2.5 flex flex-col justify-between ${
                          isOther
                            ? 'border-[#D9DDD9] bg-[#FAFBF9]'
                            : 'border-[#B7BFB9] bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between border-b border-[#D8DCD8] pb-1.5 mb-2">
                          <span className="text-[11px] font-bold text-[#161D1A]">
                            {fullDay}
                          </span>
                          <span className="font-mono tabular-nums text-xs font-bold text-[#14533C]">
                            {dayNum}
                          </span>
                        </div>

                        <div className="flex-1 flex flex-col justify-around gap-2">
                          {([0, 1, 2] as const).map((tIdx) => {
                            const task = entry.tasks[tIdx];
                            return (
                              <div
                                key={task.id}
                                className="flex items-start gap-1.5 border-b border-dashed border-[#D8DCD8] pb-2 min-h-[64px]"
                              >
                                <span
                                  className={`mt-0.5 w-3.5 h-3.5 rounded-[3px] border flex items-center justify-center text-[8px] font-bold shrink-0 ${
                                    task.done
                                      ? 'border-[#14533C] bg-[#14533C] text-white'
                                      : 'border-[#8D9690] bg-white text-transparent'
                                  }`}
                                >
                                  ✓
                                </span>
                                <p
                                  className={`text-[10px] leading-snug break-words ${
                                    task.done
                                      ? 'line-through text-[#6D7671]'
                                      : 'text-[#161D1A]'
                                  }`}
                                >
                                  {task.text}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Section: Weekly Challenge + End-of-Week Review */}
                <div className="mt-3 grid grid-cols-12 gap-3 h-[165px]">
                  {/* التحدي الأسبوعي */}
                  <div className="col-span-5 rounded-lg border border-[#B7BFB9] bg-[#FAFBF9] p-3 flex flex-col justify-between">
                    <div>
                      <div className="text-[10.5px] font-bold text-[#14533C]">
                        التحدي الأسبوعي
                      </div>
                      <p className="mt-1.5 text-xs font-semibold text-[#161D1A] border-b border-dashed border-[#CBD2CE] pb-2 min-h-[34px]">
                        {weekData.challengeTitle || ''}
                      </p>
                    </div>

                    <div className="grid grid-cols-7 gap-1.5 pt-2">
                      {week.dates.map((dk, idx) => {
                        const { shortDay } = getDayShortAndNumber(dk);
                        const done = weekData.challengeDays[idx];
                        return (
                          <div key={dk} className="flex flex-col items-center gap-1">
                            <span
                              className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
                                done
                                  ? 'border-[#14533C] bg-[#14533C] text-white'
                                  : 'border-[#8D9690] bg-white text-transparent'
                              }`}
                            >
                              ✓
                            </span>
                            <span className="text-[8.5px] text-[#434B47]">{shortDay}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* مراجعة نهاية الأسبوع */}
                  <div className="col-span-7 rounded-lg border border-[#B7BFB9] bg-white p-3 flex flex-col">
                    <div className="text-[10.5px] font-bold text-[#161D1A] mb-2">
                      مراجعة نهاية الأسبوع
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 flex-1 min-h-0">
                      <div className="rounded border border-[#D8DCD8] bg-[#FAFBF9] p-2 flex flex-col">
                        <span className="text-[10px] font-bold text-[#14533C] mb-1">
                          الجيد
                        </span>
                        <p className="text-[9.5px] text-[#161D1A] leading-snug whitespace-pre-wrap">
                          {weekData.reviewGood}
                        </p>
                      </div>
                      <div className="rounded border border-[#D8DCD8] bg-[#FAFBF9] p-2 flex flex-col">
                        <span className="text-[10px] font-bold text-amber-900 mb-1">
                          السيئ
                        </span>
                        <p className="text-[9.5px] text-[#161D1A] leading-snug whitespace-pre-wrap">
                          {weekData.reviewBad}
                        </p>
                      </div>
                      <div className="rounded border border-[#D8DCD8] bg-[#FAFBF9] p-2 flex flex-col">
                        <span className="text-[10px] font-bold text-[#161D1A] mb-1">
                          الدرس
                        </span>
                        <p className="text-[9.5px] text-[#161D1A] leading-snug whitespace-pre-wrap">
                          {weekData.reviewLesson}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Weekly Page Footer */}
                <footer className="mt-1.5 flex items-center justify-between text-[8.5px] text-[#5B645F]">
                  <span>كتيّب التتبع والتخطيط الشهري والأسبوعي</span>
                  <span className="font-mono tabular-nums">
                    صفحة {wIdx + 2} من {totalPages}
                  </span>
                </footer>
              </section>
            </div>
          );
        })}
      </div>
    </div>
  );
};
