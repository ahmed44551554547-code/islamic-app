import React, { useState } from 'react';
import { Droplets, CheckCircle2, AlertCircle, ChevronRight, ChevronLeft, BookOpen } from 'lucide-react';
import { PRAYER_DATA, WUDU_DATA } from '../data/education';
import { useApp } from '../contexts/AppContext';

const WuduVisualDiagram: React.FC<{ stepKey: string; stepNum: number }> = ({ stepKey, stepNum }) => {
  return (
    <div className="rounded-2xl bg-[#FAF7F0] dark:bg-[#16241E] border border-[#E5DDD0] dark:border-[#243830] p-6 flex flex-col items-center justify-center min-h-[220px]">
      <svg viewBox="0 0 180 120" className="w-44 h-28" aria-hidden="true">
        <rect x="10" y="10" width="160" height="100" rx="14" fill="#0E4D38" fillOpacity="0.08" stroke="#B08D3B" strokeWidth="1.2" />
        {/* Stylized water drop + geometric emblem representing step */}
        <path
          d="M90 24C90 24 68 50 68 65C68 77.2 77.8 87 90 87C102.2 87 112 77.2 112 65C112 50 90 24 90 24Z"
          fill="#0E4D38"
          fillOpacity="0.85"
          stroke="#D4AF5F"
          strokeWidth="1.5"
        />
        <text x="90" y="70" textAnchor="middle" className="fill-white text-base font-bold">
          {stepNum}
        </text>
        <text x="90" y="104" textAnchor="middle" className="fill-[#0E4D38] dark:fill-[#E7CFA0] text-[10px] font-semibold">
          {stepKey === 'intention' && 'النية والتسمية'}
          {stepKey === 'hands' && 'غسل الكفين'}
          {stepKey === 'mouth_nose' && 'المضمضة والاستنشاق'}
          {stepKey === 'face' && 'غسل الوجه كاملًا'}
          {stepKey === 'arms' && 'غسل اليدين للمرفقين'}
          {stepKey === 'head' && 'مسح الرأس والأذنين'}
          {stepKey === 'feet' && 'غسل الرجلين للكعبين'}
          {stepKey === 'dua' && 'الذكر بعد الوضوء'}
        </text>
      </svg>
    </div>
  );
};

const PrayerPostureDiagram: React.FC<{ posture: string; stepNum: number }> = ({ posture, stepNum }) => {
  return (
    <div className="rounded-2xl bg-[#FAF7F0] dark:bg-[#16241E] border border-[#E5DDD0] dark:border-[#243830] p-6 flex flex-col items-center justify-center min-h-[220px]">
      <svg viewBox="0 0 180 120" className="w-44 h-28" aria-hidden="true">
        <rect x="10" y="10" width="160" height="100" rx="14" fill="#0E4D38" fillOpacity="0.08" stroke="#B08D3B" strokeWidth="1.2" />
        {/* Clean symbolic Mihrab arch + geometric posture guide */}
        <path
          d="M60 92V50C60 34 74 24 90 24C106 24 120 34 120 50V92"
          fill="none"
          stroke="#0E4D38"
          strokeWidth="2.2"
        />
        <line x1="46" y1="92" x2="134" y2="92" stroke="#B08D3B" strokeWidth="2" />
        <circle cx="90" cy="58" r="16" fill="#0E4D38" />
        <text x="90" y="63" textAnchor="middle" className="fill-white text-sm font-bold">
          {stepNum}
        </text>
        <text x="90" y="106" textAnchor="middle" className="fill-[#0E4D38] dark:fill-[#E7CFA0] text-[10px] font-semibold">
          هيئة: {posture}
        </text>
      </svg>
    </div>
  );
};

export const WuduSection: React.FC = () => {
  const { saveProgress, showToast } = useApp();
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const step = WUDU_DATA.steps[currentStepIdx];

  const markWuduDone = async () => {
    await saveProgress({
      itemType: 'wudu',
      itemId: 'wudu-complete-guide',
      title: 'إتمام تعلم صفة الوضوء الصحيحة',
      completed: true,
    });
    showToast('تم حفظ إتمام دليل تعليم الوضوء في سجلك.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <div>
          <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            تعليم الوضوء خطوة بخطوة
          </h1>
          <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
            شرح تفاعلي ميسّر لمفهوم الوضوء وشروطه وخطواته المرتبة ونواقضه
          </p>
        </div>

        <button
          type="button"
          onClick={markWuduDone}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-xs sm:text-sm font-medium transition-colors"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>توثيق إتمام الدليل</span>
        </button>
      </div>

      {/* Importance & Prerequisites */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-3">
          <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
            <Droplets className="w-5 h-5" />
            <span>معنى الوضوء وأهميته</span>
          </h2>
          <p className="text-sm leading-relaxed text-[#2A352F] dark:text-[#DCE3DF]">
            {WUDU_DATA.importance}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-3">
          <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            شروط صحة الوضوء
          </h2>
          <ul className="space-y-2 text-sm text-[#2A352F] dark:text-[#DCE3DF] list-disc pr-5">
            {WUDU_DATA.prerequisites.map((p, idx) => (
              <li key={idx}>{p}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interactive Step-by-Step Guide */}
      <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-amiri text-2xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
            خطوات الوضوء المرتبة ({currentStepIdx + 1} / {WUDU_DATA.steps.length})
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentStepIdx === 0}
              onClick={() => setCurrentStepIdx((i) => Math.max(0, i - 1))}
              className="px-3.5 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] text-xs font-medium disabled:opacity-40 inline-flex items-center gap-1"
            >
              <ChevronRight className="w-4 h-4" />
              <span>السابق</span>
            </button>
            <button
              type="button"
              disabled={currentStepIdx === WUDU_DATA.steps.length - 1}
              onClick={() => setCurrentStepIdx((i) => Math.min(WUDU_DATA.steps.length - 1, i + 1))}
              className="px-3.5 py-2 rounded-xl bg-[#0E4D38] text-white text-xs font-medium disabled:opacity-40 inline-flex items-center gap-1"
            >
              <span>التالي</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5">
            <WuduVisualDiagram stepKey={step.visualKey} stepNum={step.step} />
          </div>
          <div className="md:col-span-7 space-y-3">
            <div className="text-xs font-semibold text-[#8A6D29] dark:text-[#D4AF5F]">
              الخطوة {step.step} · الحكم الفقهي: {step.rule}
            </div>
            <h3 className="font-amiri text-2xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              {step.title}
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[#2A352F] dark:text-[#DCE3DF]">
              {step.description}
            </p>
          </div>
        </div>

        {/* Stepper Dots / Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-2 border-t border-[#EFE9DC] dark:border-[#22332C]">
          {WUDU_DATA.steps.map((s, idx) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setCurrentStepIdx(idx)}
              className={`px-2.5 py-2 rounded-xl text-xs font-medium text-center transition-colors ${
                idx === currentStepIdx
                  ? 'bg-[#0E4D38] text-white'
                  : 'bg-[#FAF7F0] dark:bg-[#182721] text-[#4A5851] dark:text-[#C5D0CA]'
              }`}
            >
              {s.step}. {s.title.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Invalidators & Common Mistakes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-3">
          <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            <span>نواقض الوضوء</span>
          </h2>
          <ul className="space-y-2 text-sm text-[#2A352F] dark:text-[#DCE3DF] list-disc pr-5 leading-relaxed">
            {WUDU_DATA.invalidators.map((inv, idx) => (
              <li key={idx}>{inv}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-3">
          <h2 className="font-amiri text-xl font-bold text-[#8A6D29] dark:text-[#E7CFA0]">
            أخطاء شائعة ينبغي تجنبها
          </h2>
          <ul className="space-y-2 text-sm text-[#2A352F] dark:text-[#DCE3DF] list-disc pr-5 leading-relaxed">
            {WUDU_DATA.commonMistakes.map((m, idx) => (
              <li key={idx}>{m}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export const PrayerSection: React.FC = () => {
  const { saveProgress, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'steps' | 'rulings' | 'five' | 'mistakes'>('steps');
  const [stepIdx, setStepIdx] = useState(0);

  const step = PRAYER_DATA.steps[stepIdx];

  const markPrayerDone = async () => {
    await saveProgress({
      itemType: 'prayer',
      itemId: 'prayer-complete-guide',
      title: 'إتمام تعلم أحكام وصفة الصلاة',
      completed: true,
    });
    showToast('تم حفظ إتمام دليل تعليم الصلاة في سجلك.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <div>
          <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            تعليم الصلاة وأحكامها
          </h1>
          <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
            شروط الصلاة وأركانها وواجباتها وسننها وصفتها خطوة بخطوة مع مراعاة الخلاف الفقهي المعتبر
          </p>
        </div>

        <button
          type="button"
          onClick={markPrayerDone}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-xs sm:text-sm font-medium transition-colors"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>توثيق إتمام الدليل</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'steps', label: 'كيفية أداء الصلاة خطوة بخطوة' },
          { id: 'rulings', label: 'الشروط والأركان والواجبات والسنن' },
          { id: 'five', label: 'الصلوات الخمس وعدد ركعاتها' },
          { id: 'mistakes', label: 'الجماعة وسجود السهو والأخطاء الشائعة' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-[#0E4D38] text-white'
                : 'bg-white dark:bg-[#131F1A] border border-[#E5DDD0] dark:border-[#243830] text-[#37463F] dark:text-[#D5DDD8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'steps' && (
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-amiri text-2xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
              صفة الصلاة الصحيحة ({stepIdx + 1} / {PRAYER_DATA.steps.length})
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="px-3.5 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] text-xs font-medium disabled:opacity-40 inline-flex items-center gap-1"
              >
                <ChevronRight className="w-4 h-4" />
                <span>السابق</span>
              </button>
              <button
                type="button"
                disabled={stepIdx === PRAYER_DATA.steps.length - 1}
                onClick={() => setStepIdx((i) => Math.min(PRAYER_DATA.steps.length - 1, i + 1))}
                className="px-3.5 py-2 rounded-xl bg-[#0E4D38] text-white text-xs font-medium disabled:opacity-40 inline-flex items-center gap-1"
              >
                <span>التالي</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5">
              <PrayerPostureDiagram posture={step.posture} stepNum={step.step} />
            </div>
            <div className="md:col-span-7 space-y-3">
              <div className="text-xs font-semibold text-[#8A6D29] dark:text-[#D4AF5F]">
                المرحلة {step.step} · الهيئة: {step.posture}
              </div>
              <h3 className="font-amiri text-2xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
                {step.title}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#2A352F] dark:text-[#DCE3DF]">
                {step.detail}
              </p>
              <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#EAE2D3] dark:border-[#243830] p-4">
                <div className="text-xs font-semibold text-[#0E4D38] dark:text-[#D4AF5F] mb-1">
                  الذكر المشروع في هذا الموضع:
                </div>
                <p className="font-amiri text-lg text-[#1C2420] dark:text-[#F4EFE6]">
                  {step.dhikr}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-3 border-t border-[#EFE9DC] dark:border-[#22332C]">
            {PRAYER_DATA.steps.map((s, idx) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`px-2 py-2 rounded-xl text-xs font-medium transition-colors ${
                  idx === stepIdx
                    ? 'bg-[#0E4D38] text-white'
                    : 'bg-[#FAF7F0] dark:bg-[#182721] text-[#4A5851] dark:text-[#C5D0CA]'
                }`}
              >
                {s.step}. {s.posture}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'rulings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { title: 'شروط الصلاة', items: PRAYER_DATA.conditions },
            { title: 'أركان الصلاة', items: PRAYER_DATA.pillars },
            { title: 'واجبات الصلاة', items: PRAYER_DATA.obligations },
            { title: 'سنن الصلاة', items: PRAYER_DATA.sunan },
          ].map((block) => (
            <div
              key={block.title}
              className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-3"
            >
              <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>{block.title}</span>
              </h2>
              <ul className="space-y-2 text-sm text-[#2A352F] dark:text-[#DCE3DF] list-disc pr-5 leading-relaxed">
                {block.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'five' && (
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-[#FAF7F0] dark:bg-[#182721] border-b border-[#E5DDD0] dark:border-[#243830]">
                <tr>
                  <th className="py-3.5 px-5 font-bold text-[#0E4D38] dark:text-[#E7CFA0]">الصلاة</th>
                  <th className="py-3.5 px-5 font-bold text-[#0E4D38] dark:text-[#E7CFA0]">عدد الركعات</th>
                  <th className="py-3.5 px-5 font-bold text-[#0E4D38] dark:text-[#E7CFA0]">وقتها الشرعي</th>
                  <th className="py-3.5 px-5 font-bold text-[#0E4D38] dark:text-[#E7CFA0]">السنن الرواتب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC] dark:divide-[#22332C]">
                {PRAYER_DATA.fivePrayers.map((p) => (
                  <tr key={p.name}>
                    <td className="py-3.5 px-5 font-semibold text-[#1C2420] dark:text-[#F4EFE6]">{p.name}</td>
                    <td className="py-3.5 px-5 text-[#37463F] dark:text-[#D5DDD8]">{p.rakat}</td>
                    <td className="py-3.5 px-5 text-[#57655E] dark:text-[#B4C0BA]">{p.time}</td>
                    <td className="py-3.5 px-5 text-[#57655E] dark:text-[#B4C0BA]">{p.sunnah}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'mistakes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-3">
            <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              صلاة الجماعة
            </h2>
            <p className="text-sm leading-relaxed text-[#2A352F] dark:text-[#DCE3DF]">
              {PRAYER_DATA.jamaah}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-3">
            <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              سجود السهو
            </h2>
            <p className="text-sm leading-relaxed text-[#2A352F] dark:text-[#DCE3DF]">
              {PRAYER_DATA.sujudSahw}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-3">
            <h2 className="font-amiri text-xl font-bold text-[#8A6D29] dark:text-[#E7CFA0]">
              الأخطاء الشائعة في الصلاة
            </h2>
            <ul className="space-y-2 text-sm text-[#2A352F] dark:text-[#DCE3DF] list-disc pr-5 leading-relaxed">
              {PRAYER_DATA.commonMistakes.map((m, idx) => (
                <li key={idx}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
