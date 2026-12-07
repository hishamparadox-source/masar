import { useState } from 'react';
import {
  CalendarDays,
  CalendarRange,
  CheckSquare,
  FileText,
  Printer,
  Settings,
} from 'lucide-react';
import { MonthlyBoardView } from './components/MonthlyBoardView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PrintBookletView } from './components/PrintBookletView';
import { QuickDailyView } from './components/QuickDailyView';
import { SettingsView } from './components/SettingsView';
import { WeeklyPlannerView } from './components/WeeklyPlannerView';
import { useNotifications } from './hooks/useNotifications';
import { usePlannerStore } from './hooks/usePlannerStore';
import type { WeekData } from './types/planner';
import { formatDateKey, formatMonthKey, parseDateKey } from './utils/calendar';

type ActiveTab = 'daily' | 'monthly' | 'weekly' | 'print' | 'settings';

export default function App() {
  const today = new Date();
  const [activeTab, setActiveTab] = useState<ActiveTab>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(formatDateKey(today));
  const [viewYear, setViewYear] = useState<number>(today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth());
  const [selectedWeek, setSelectedWeek] = useState<number>(1);

  const {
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
  } = usePlannerStore();

  const { permission, requestPermission, sendTestNotification } = useNotifications(
    state,
    markNotificationFired
  );

  const handleSelectDate = (dateKey: string) => {
    setSelectedDate(dateKey);
    const d = parseDateKey(dateKey);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const handleChangeMonth = (year: number, monthIndex: number) => {
    setViewYear(year);
    setViewMonth(monthIndex);
    setSelectedWeek(1);
  };

  const handleToggleChallengeDay = (
    monthKey: string,
    weekNumber: number,
    dayIdx: number
  ) => {
    updateWeekData(monthKey, weekNumber, (prev) => {
      const next = [...prev.challengeDays] as WeekData['challengeDays'];
      next[dayIdx] = !next[dayIdx];
      return { ...prev, challengeDays: next };
    });
  };

  const handleJumpToDay = (dateKey: string) => {
    handleSelectDate(dateKey);
    setActiveTab('daily');
  };

  const currentMonthKey = formatMonthKey(viewYear, viewMonth);

  const navItems: { id: ActiveTab; label: string; icon: typeof CheckSquare }[] = [
    { id: 'daily', label: 'التدوين السريع', icon: CheckSquare },
    { id: 'monthly', label: 'اللوحة الشهرية', icon: CalendarDays },
    { id: 'weekly', label: 'التخطيط الأسبوعي', icon: CalendarRange },
    { id: 'print', label: 'الكتيّب PDF', icon: FileText },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F3] text-[#161D1A]">
      {/* Top Bar Contract: 3 zones (Wordmark — Nav links — 1 Primary Action) */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E2E5E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('daily')}
            className="text-lg font-bold tracking-tight text-[#112A22] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            كتيّب المسار
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#434B47]"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-[#14533C] text-[#112A22] font-semibold'
                      : 'border-transparent hover:text-[#112A22]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('print')}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-lg bg-[#14533C] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#1E6B52] transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>طباعة PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Utility Strip for In-App PWA Install (suppressed automatically when installed) */}
      <div className="no-print max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 flex items-center justify-end empty:hidden">
        <PWAInstallButton compact />
      </div>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 pb-24 md:pb-10">
        {activeTab === 'daily' && (
          <QuickDailyView
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
            habits={state.habits}
            dayEntry={getDay(selectedDate)}
            weekStartDay={state.weekStartDay}
            getWeekData={getWeekData}
            onToggleHabit={toggleHabit}
            onCyclePrayer={cyclePrayer}
            onSetSleepHours={setSleepHours}
            onSetHighlight={setHighlight}
            onUpdateTask={updateTask}
            onToggleChallengeDay={handleToggleChallengeDay}
          />
        )}

        {activeTab === 'monthly' && (
          <MonthlyBoardView
            year={viewYear}
            monthIndex={viewMonth}
            onChangeMonth={handleChangeMonth}
            habits={state.habits}
            getDay={getDay}
            monthSummary={getMonthSummary(currentMonthKey)}
            onSetMonthSummary={setMonthSummary}
            onToggleHabit={toggleHabit}
            onCyclePrayer={cyclePrayer}
            onSetSleepHours={setSleepHours}
            onSetHighlight={setHighlight}
            onJumpToDay={handleJumpToDay}
          />
        )}

        {activeTab === 'weekly' && (
          <WeeklyPlannerView
            year={viewYear}
            monthIndex={viewMonth}
            selectedWeekNumber={selectedWeek}
            onSelectWeekNumber={setSelectedWeek}
            weekStartDay={state.weekStartDay}
            getDay={getDay}
            getWeekData={getWeekData}
            onUpdateTask={updateTask}
            onUpdateWeekData={updateWeekData}
          />
        )}

        {activeTab === 'print' && (
          <PrintBookletView
            year={viewYear}
            monthIndex={viewMonth}
            onChangeMonth={handleChangeMonth}
            weekStartDay={state.weekStartDay}
            habits={state.habits}
            getDay={getDay}
            monthSummary={getMonthSummary(currentMonthKey)}
            getWeekData={getWeekData}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            habits={state.habits}
            weekStartDay={state.weekStartDay}
            notifications={state.notifications}
            permission={permission}
            onAddHabit={addHabit}
            onUpdateHabit={updateHabit}
            onRemoveHabit={removeHabit}
            onSetWeekStartDay={setWeekStartDay}
            onUpdateNotifications={updateNotifications}
            onRequestNotificationPermission={requestPermission}
            onSendTestNotification={sendTestNotification}
            onExportJson={exportJson}
            onImportJson={importJson}
            onResetAllData={resetAllData}
          />
        )}
      </main>

      {/* Mobile Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E5E2]"
      >
        <div className="grid grid-cols-5 h-15">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                  active ? 'text-[#14533C] font-bold' : 'text-[#5B645F]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-[64px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
