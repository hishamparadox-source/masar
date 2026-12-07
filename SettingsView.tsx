import React, { useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import type { PermissionStatus } from '../hooks/useNotifications';
import type { HabitDefinition, NotificationSettings } from '../types/planner';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  habits: HabitDefinition[];
  weekStartDay: 6 | 0;
  notifications: NotificationSettings;
  permission: PermissionStatus;
  onAddHabit: (name: string, shortLabel: string) => void;
  onUpdateHabit: (id: string, name: string, shortLabel: string) => void;
  onRemoveHabit: (id: string) => void;
  onSetWeekStartDay: (day: 6 | 0) => void;
  onUpdateNotifications: (patch: { enabled?: boolean; dailyCheckInTime?: string }) => void;
  onRequestNotificationPermission: () => Promise<PermissionStatus>;
  onSendTestNotification: () => Promise<boolean>;
  onExportJson: () => void;
  onImportJson: (file: File) => Promise<boolean>;
  onResetAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  habits,
  weekStartDay,
  notifications,
  permission,
  onAddHabit,
  onUpdateHabit,
  onRemoveHabit,
  onSetWeekStartDay,
  onUpdateNotifications,
  onRequestNotificationPermission,
  onSendTestNotification,
  onExportJson,
  onImportJson,
  onResetAllData,
}) => {
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitShort, setNewHabitShort] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleEnableNotifications = async () => {
    const result = await onRequestNotificationPermission();
    if (result === 'granted') {
      onUpdateNotifications({ enabled: true });
      setStatusMessage('تم تفعيل إذن الإشعارات بنجاح.');
    } else if (result === 'denied') {
      onUpdateNotifications({ enabled: false });
      setStatusMessage('تم حظر الإشعارات في المتصفح. يرجى السماح بها من إعدادات الموقع.');
    } else {
      setStatusMessage('المتصفح الحالي لا يدعم إشعارات الويب.');
    }
  };

  const handleTestNotification = async () => {
    const ok = await onSendTestNotification();
    if (ok) {
      setStatusMessage('تم إرسال الإشعار التجريبي عبر عامل الخدمة (Service Worker).');
    } else {
      setStatusMessage('يرجى السماح بالإشعارات أولاً لإرسال إشعار تجريبي.');
    }
  };

  const handleAddHabitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    onAddHabit(newHabitName, newHabitShort);
    setNewHabitName('');
    setNewHabitShort('');
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = await onImportJson(file);
    setStatusMessage(
      ok
        ? 'تم استيراد النسخة الاحتياطية بنجاح.'
        : 'تعذر قراءة الملف. تأكد من أنه ملف JSON صالح مصدّر من الأداة.'
    );
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#14533C]/30 bg-[#EEF5F1] px-4 py-3 text-sm font-medium text-[#14533C]"
        >
          {statusMessage}
        </div>
      )}

      {/* Push Notifications & Reminders */}
      <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#14533C]" />
            <div>
              <h2 className="text-base font-bold text-[#161D1A]">
                إشعارات التذكير (Push Notifications)
              </h2>
              <p className="text-xs text-[#5B645F]">
                تعمل محلياً وعبر عامل الخدمة حتى دون اتصال بالإنترنت
              </p>
            </div>
          </div>

          <div className="text-xs font-medium text-[#5B645F]">
            حالة الإذن:{' '}
            <span className="font-semibold text-[#161D1A]">
              {permission === 'granted'
                ? 'مفعّل'
                : permission === 'denied'
                ? 'محظور'
                : permission === 'unsupported'
                ? 'غير مدعوم'
                : 'بانتظار الموافقة'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {permission !== 'granted' ? (
            <button
              type="button"
              onClick={() => void handleEnableNotifications()}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#14533C] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E6B52] transition-colors"
            >
              <Bell className="w-4 h-4" />
              <span>تفعيل إشعارات التطبيق</span>
            </button>
          ) : (
            <label className="min-h-[44px] inline-flex items-center gap-2.5 rounded-lg border border-[#D8DCD8] px-3.5 py-2 text-sm font-medium text-[#161D1A] cursor-pointer">
              <input
                type="checkbox"
                checked={notifications.enabled}
                onChange={(e) =>
                  onUpdateNotifications({ enabled: e.target.checked })
                }
                className="w-4 h-4 accent-[#14533C]"
              />
              <span>تشغيل التذكير اليومي والمهام</span>
            </label>
          )}

          <label className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#D8DCD8] px-3.5 py-2 text-sm text-[#161D1A]">
            <span className="text-xs text-[#5B645F]">موعد التدوين اليومي:</span>
            <input
              type="time"
              value={notifications.dailyCheckInTime}
              onChange={(e) =>
                onUpdateNotifications({ dailyCheckInTime: e.target.value })
              }
              className="font-mono tabular-nums text-sm focus:outline-none"
            />
          </label>

          <button
            type="button"
            onClick={() => void handleTestNotification()}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#D8DCD8] bg-[#FAFBF9] px-4 py-2 text-sm font-medium text-[#161D1A] hover:bg-[#F0F2F0] transition-colors"
          >
            <span>إرسال إشعار تجريبي</span>
          </button>
        </div>
      </section>

      {/* Habits Customization */}
      <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#161D1A]">إدارة العادات اليومية</h2>
          <p className="text-xs text-[#5B645F]">
            تظهر هذه العادات في التدوين السريع وأعمدة اللوحة الشهرية (الصفحة 1 في الـ PDF)
          </p>
        </div>

        <div className="space-y-2.5">
          {habits.map((habit) => (
            <div
              key={habit.id}
              className="flex flex-col sm:flex-row sm:items-center gap-2.5 rounded-xl border border-[#E5E8E5] bg-[#FAFBF9] p-3"
            >
              <input
                type="text"
                value={habit.name}
                onChange={(e) =>
                  onUpdateHabit(habit.id, e.target.value, habit.shortLabel)
                }
                aria-label="اسم العادة"
                className="flex-1 min-h-[40px] rounded-lg border border-[#D8DCD8] bg-white px-3 text-sm text-[#161D1A] focus:border-[#14533C] focus:outline-none"
              />
              <input
                type="text"
                value={habit.shortLabel}
                maxLength={8}
                onChange={(e) =>
                  onUpdateHabit(habit.id, habit.name, e.target.value)
                }
                aria-label="الاختصار في الجدول"
                placeholder="اختصار"
                className="sm:w-28 min-h-[40px] rounded-lg border border-[#D8DCD8] bg-white px-3 text-xs text-center text-[#161D1A] focus:border-[#14533C] focus:outline-none"
              />
              <button
                type="button"
                disabled={habits.length <= 1}
                onClick={() => onRemoveHabit(habit.id)}
                aria-label={`حذف ${habit.name}`}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E5E8E5] bg-white text-[#5B645F] hover:text-red-700 hover:border-red-200 disabled:opacity-40"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddHabitSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <input
            type="text"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="اسم عادة جديدة (مثال: أذكار الصباح والمساء)"
            className="flex-1 min-h-[44px] rounded-xl border border-[#D8DCD8] bg-[#FAFBF9] px-3.5 text-sm text-[#161D1A] focus:border-[#14533C] focus:bg-white focus:outline-none"
          />
          <input
            type="text"
            value={newHabitShort}
            maxLength={8}
            onChange={(e) => setNewHabitShort(e.target.value)}
            placeholder="اختصار (أذكار)"
            className="sm:w-32 min-h-[44px] rounded-xl border border-[#D8DCD8] bg-[#FAFBF9] px-3 text-sm text-[#161D1A] focus:border-[#14533C] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#14533C] px-4 text-sm font-medium text-white hover:bg-[#1E6B52] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة عادة</span>
          </button>
        </form>
      </section>

      {/* Week Start Day & PWA Install */}
      <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-5 h-5 text-[#14533C]" />
          <div>
            <h2 className="text-base font-bold text-[#161D1A]">بداية الأسبوع</h2>
            <p className="text-xs text-[#5B645F]">
              يحدد تقسيم صفحات الأسابيع (من 5 إلى 7 صفحات إجمالاً)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-[#F2F4F2] p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => onSetWeekStartDay(6)}
            className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-colors ${
              weekStartDay === 6
                ? 'bg-[#14533C] text-white'
                : 'text-[#434B47] hover:text-[#161D1A]'
            }`}
          >
            السبت
          </button>
          <button
            type="button"
            onClick={() => onSetWeekStartDay(0)}
            className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-colors ${
              weekStartDay === 0
                ? 'bg-[#14533C] text-white'
                : 'text-[#434B47] hover:text-[#161D1A]'
            }`}
          >
            الأحد
          </button>
        </div>
      </section>

      {/* JSON Backup & Restore + App Install */}
      <section className="bg-white border border-[#E2E5E2] rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#161D1A]">
            النسخ الاحتياطي (JSON) والتثبيت
          </h2>
          <p className="text-xs text-[#5B645F]">
            تُحفظ بياناتك تلقائياً في المتصفح (localStorage). يمكنك تصدير نسخة احتياطية أو استعادتها في أي وقت.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#D8DCD8] bg-white px-4 py-2 text-sm font-medium text-[#161D1A] hover:bg-[#F4F5F3]"
          >
            <Download className="w-4 h-4 text-[#14533C]" />
            <span>تصدير نسخة احتياطية (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#D8DCD8] bg-white px-4 py-2 text-sm font-medium text-[#161D1A] hover:bg-[#F4F5F3]"
          >
            <Upload className="w-4 h-4 text-[#14533C]" />
            <span>استيراد نسخة (JSON)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleFileImport(e)}
            className="hidden"
          />

          <PWAInstallButton />
        </div>

        <div className="pt-3 border-t border-[#EEF0EE] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#5B645F]">
            إعادة تعيين كافة السجلات والعودة للإعدادات الافتراضية
          </span>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>مسح البيانات</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                  setStatusMessage('تم مسح البيانات وإعادة التهيئة.');
                }}
                className="min-h-[40px] rounded-lg bg-red-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-800"
              >
                تأكيد المسح النهائي
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-lg border border-[#D8DCD8] bg-white px-3.5 py-2 text-xs font-medium text-[#161D1A]"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
