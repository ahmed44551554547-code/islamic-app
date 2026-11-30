import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, BookOpen } from 'lucide-react';
import { ADHKAR_CATEGORIES, ADHKAR_ITEMS } from '../data/adhkar';
import { useApp } from '../contexts/AppContext';
import { DhikrItem } from '../types';

export const AdhkarSection: React.FC = () => {
  const { customContent } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>(ADHKAR_CATEGORIES[0]);
  const [counts, setCounts] = useState<Record<string, number>>({});

  // Merge built-in authentic Adhkar + Admin-published custom Adhkar
  const allAdhkar: DhikrItem[] = useMemo(() => {
    const adminAdded: DhikrItem[] = customContent
      .filter((c) => c.contentType === 'dhikr')
      .map((c) => ({
        id: `custom-${c.id}`,
        category: c.category || 'أذكار متنوعة',
        text: c.body,
        source: c.source || 'إضافة علمية مراجعة',
        repeat: 1,
        benefit: c.title,
      }));
    return [...ADHKAR_ITEMS, ...adminAdded];
  }, [customContent]);

  const items = allAdhkar.filter((item) => item.category === selectedCategory);

  const handleTap = (item: DhikrItem) => {
    setCounts((prev) => {
      const current = prev[item.id] ?? 0;
      if (current >= item.repeat) return prev;
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(10);
        } catch {
          // ignore
        }
      }
      return { ...prev, [item.id]: current + 1 };
    });
  };

  const resetItem = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const resetCategory = () => {
    setCounts((prev) => {
      const copy = { ...prev };
      items.forEach((i) => {
        copy[i.id] = 0;
      });
      return copy;
    });
  };

  const completedCount = items.filter((i) => (counts[i.id] ?? 0) >= i.repeat).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <div>
          <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            الأذكار اليومية المأثورة
          </h1>
          <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
            أذكار صحيحة مخرّجة من دواوين السنة النبوية مع عدّاد تفاعلي للتكرار
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#57655E] dark:text-[#B4C0BA] tabular-nums">
            المكتمل: {completedCount} من {items.length}
          </span>
          <button
            type="button"
            onClick={resetCategory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] text-xs font-medium hover:bg-[#F2ECE1] dark:hover:bg-[#192822] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط الفئة</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {ADHKAR_CATEGORIES.map((cat) => {
          const active = cat === selectedCategory;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#0E4D38] text-white'
                  : 'bg-white dark:bg-[#131F1A] border border-[#E5DDD0] dark:border-[#243830] text-[#37463F] dark:text-[#D5DDD8] hover:border-[#0E4D38]/40'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Adhkar Cards */}
      <div className="space-y-4">
        {items.map((item) => {
          const current = counts[item.id] ?? 0;
          const isDone = current >= item.repeat;
          const remaining = Math.max(0, item.repeat - current);

          return (
            <article
              key={item.id}
              className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
                isDone
                  ? 'border-[#156B4E]/50 bg-[#F2F8F5] dark:bg-[#14261F]'
                  : 'border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#EFE9DC] dark:border-[#22332C] text-xs text-[#6B7670] dark:text-[#A9B5AF]">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-[#0E4D38] dark:text-[#D4AF5F]" />
                  <span>{item.source}</span>
                </div>
                {isDone && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0E4D38] dark:text-[#6EE7B7]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>تم إكمال الذكر</span>
                  </span>
                )}
              </div>

              <p className="font-amiri text-xl sm:text-2xl leading-loose text-[#1C2420] dark:text-[#F4EFE6]">
                {item.text}
              </p>

              {item.benefit && (
                <p className="text-xs sm:text-sm text-[#57655E] dark:text-[#B4C0BA] mt-3">
                  الفائدة: {item.benefit}
                </p>
              )}

              <div className="mt-5 pt-4 border-t border-[#EFE9DC] dark:border-[#22332C] flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#57655E] dark:text-[#B4C0BA] tabular-nums">
                  التكرار المطلوب: <strong className="text-[#1C2420] dark:text-white">{item.repeat}</strong> ·{' '}
                  المتبقي: <strong className="text-[#0E4D38] dark:text-[#E7CFA0]">{remaining}</strong>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => resetItem(item.id)}
                    aria-label="تصفير العداد"
                    className="w-10 h-10 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] flex items-center justify-center text-[#57655E] hover:bg-[#FAF7F0] dark:hover:bg-[#1A2B24]"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    disabled={isDone}
                    onClick={() => handleTap(item)}
                    className={`px-6 py-2.5 rounded-xl text-sm font-semibold tabular-nums transition-colors ${
                      isDone
                        ? 'bg-[#156B4E]/15 text-[#0E4D38] dark:text-[#6EE7B7] cursor-default'
                        : 'bg-[#0E4D38] hover:bg-[#156B4E] text-white'
                    }`}
                  >
                    {isDone ? `مكتمل (${item.repeat}/${item.repeat})` : `تسبيح (${current}/${item.repeat})`}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
