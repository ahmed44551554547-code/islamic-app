import React, { useEffect, useState } from 'react';
import { RotateCcw, Save, CheckCircle2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const DHIKR_OPTIONS = [
  'سبحان الله',
  'الحمد لله',
  'لا إله إلا الله',
  'الله أكبر',
  'أستغفر الله العظيم وأتوب إليه',
  'سبحان الله وبحمده، سبحان الله العظيم',
  'لا حول ولا قوة إلا بالله',
  'اللهم صلِّ وسلم على نبينا محمد',
];

const TARGET_PRESETS = [33, 99, 100, 1000];

export const TasbihSection: React.FC = () => {
  const { saveProgress, progressList, showToast } = useApp();

  const [selectedDhikr, setSelectedDhikr] = useState(DHIKR_OPTIONS[0]);
  const [target, setTarget] = useState(33);
  const [customTarget, setCustomTarget] = useState('');
  const [count, setCount] = useState(0);
  const [todayTotal, setTodayTotal] = useState<number>(() => {
    const todayKey = `tasbih_daily_${new Date().toISOString().slice(0, 10)}`;
    const saved = localStorage.getItem(todayKey);
    return saved ? parseInt(saved, 10) || 0 : 0;
  });

  useEffect(() => {
    const todayKey = `tasbih_daily_${new Date().toISOString().slice(0, 10)}`;
    localStorage.setItem(todayKey, String(todayTotal));
  }, [todayTotal]);

  const increment = () => {
    setCount((c) => c + 1);
    setTodayTotal((t) => t + 1);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(count + 1 === target ? [30, 40, 30] : 12);
      } catch {
        // ignore
      }
    }
  };

  const resetCounter = () => {
    setCount(0);
  };

  const handleSaveSession = async () => {
    if (count === 0) {
      showToast('ابدأ التسبيح أولاً قبل حفظ الجلسة.');
      return;
    }
    const sessionId = `session_${Date.now()}`;
    await saveProgress({
      itemType: 'tasbih',
      itemId: sessionId,
      title: `${selectedDhikr} (${count} تسبيحة)`,
      completed: count >= target,
      count,
    });
    showToast(`تم حفظ جلسة التسبيح: ${count} مرة.`);
  };

  const savedSessions = progressList.filter((p) => p.itemType === 'tasbih').slice(0, 8);
  const progressPct = target > 0 ? Math.min(100, Math.round((count / target) * 100)) : 0;
  const reachedTarget = count >= target;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
          السبحة الإلكترونية
        </h1>
        <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
          مساحة هادئة ومريحة للذكر والتسبيح اليومي مع حفظ الجلسات ومتابعة الإحصاءات
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Tactile Counter */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
          <div className="w-full space-y-1">
            <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F]">الذكر المختار</div>
            <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-[#0E4D38] dark:text-[#FAF7F0]">
              {selectedDhikr}
            </h2>
          </div>

          {/* Large Tactile Ring Button */}
          <button
            type="button"
            onClick={increment}
            className={`relative w-60 h-60 sm:w-64 sm:h-64 rounded-full border-4 flex flex-col items-center justify-center transition-transform active:scale-95 select-none focus-visible:outline-4 focus-visible:outline-[#B08D3B] ${
              reachedTarget
                ? 'border-[#156B4E] bg-[#0E4D38] text-white'
                : 'border-[#B08D3B]/60 bg-[#FAF7F0] dark:bg-[#182821] text-[#1C2420] dark:text-[#FAF7F0]'
            }`}
          >
            <span className="text-5xl sm:text-6xl font-bold tabular-nums">{count}</span>
            <span
              className={`text-xs mt-2 tabular-nums ${
                reachedTarget ? 'text-[#E7CFA0]' : 'text-[#6B7670] dark:text-[#AAB6B0]'
              }`}
            >
              الهدف: {target} ({progressPct}%)
            </span>
            <span
              className={`text-xs mt-3 font-medium ${
                reachedTarget ? 'text-white/90' : 'text-[#0E4D38] dark:text-[#D4AF5F]'
              }`}
            >
              اضغط للتسبيح
            </span>
          </button>

          {reachedTarget && (
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E4D38] dark:text-[#6EE7B7]">
              <CheckCircle2 className="w-4 h-4" />
              <span>تم بلوغ الهدف المحدد، تقبل الله طاعتكم</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="w-full flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={resetCounter}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] text-sm font-medium hover:bg-[#FAF7F0] dark:hover:bg-[#1A2B24] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>تصفير العداد</span>
            </button>

            <button
              type="button"
              onClick={handleSaveSession}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-sm font-medium transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>حفظ الجلسة</span>
            </button>
          </div>
        </div>

        {/* Settings & Statistics */}
        <div className="lg:col-span-5 space-y-4">
          {/* Daily Statistics */}
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              إحصاءات الذكر اليوم
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] p-3.5 border border-[#EAE2D3] dark:border-[#243830]">
                <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">مجموع اليوم</div>
                <div className="text-2xl font-bold tabular-nums text-[#0E4D38] dark:text-[#E7CFA0] mt-1">
                  {todayTotal}
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] p-3.5 border border-[#EAE2D3] dark:border-[#243830]">
                <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">الجلسات المحفوظة</div>
                <div className="text-2xl font-bold tabular-nums text-[#0E4D38] dark:text-[#E7CFA0] mt-1">
                  {savedSessions.length}
                </div>
              </div>
            </div>
          </div>

          {/* Dhikr Selector */}
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 space-y-3">
            <label htmlFor="dhikr-select" className="block text-sm font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              اختيار صيغة الذكر
            </label>
            <select
              id="dhikr-select"
              value={selectedDhikr}
              onChange={(e) => {
                setSelectedDhikr(e.target.value);
                setCount(0);
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
            >
              {DHIKR_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <div className="pt-2 space-y-2">
              <div className="text-xs font-semibold text-[#57655E] dark:text-[#B4C0BA]">
                تحديد الهدف
              </div>
              <div className="flex flex-wrap gap-2">
                {TARGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTarget(preset)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                      target === preset
                        ? 'bg-[#0E4D38] text-white'
                        : 'border border-[#DFD6C5] dark:border-[#2A3F36] text-[#37463F] dark:text-[#D5DDD8]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={customTarget}
                  onChange={(e) => setCustomTarget(e.target.value)}
                  placeholder="هدف مخصص..."
                  className="flex-1 px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = parseInt(customTarget, 10);
                    if (val > 0) {
                      setTarget(val);
                      setCustomTarget('');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#B08D3B] text-white text-xs font-semibold"
                >
                  تطبيق
                </button>
              </div>
            </div>
          </div>

          {/* Saved Sessions History */}
          {savedSessions.length > 0 && (
            <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
                أحدث الجلسات المحفوظة
              </h3>
              <ul className="space-y-2 text-xs">
                {savedSessions.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between py-2 border-b border-[#EFE9DC] dark:border-[#22332C] last:border-0"
                  >
                    <span className="text-[#1C2420] dark:text-[#EAE3D5]">{s.title}</span>
                    <span className="tabular-nums text-[#6B7670] dark:text-[#AAB6B0]">
                      {s.count ?? 0} مرة
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
