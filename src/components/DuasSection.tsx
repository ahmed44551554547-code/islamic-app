import React, { useMemo, useState } from 'react';
import { Bookmark, Copy, Search, Check } from 'lucide-react';
import { DUA_CATEGORIES, DUA_ITEMS } from '../data/duas';
import { useApp } from '../contexts/AppContext';
import { DuaItem } from '../types';

export const DuasSection: React.FC = () => {
  const { toggleBookmark, isBookmarked, customContent, showToast } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const allDuas: DuaItem[] = useMemo(() => {
    const adminDuas: DuaItem[] = customContent
      .filter((c) => c.contentType === 'dua')
      .map((c) => ({
        id: `custom-${c.id}`,
        category: c.category || 'أدعية من السنة النبوية',
        text: c.body,
        source: c.source || 'مصدر موثق',
        explanation: c.title,
      }));
    return [...DUA_ITEMS, ...adminDuas];
  }, [customContent]);

  const filtered = allDuas.filter((item) => {
    const matchCategory = selectedCategory === 'الكل' || item.category === selectedCategory;
    const q = searchQuery.trim();
    const matchQuery =
      !q ||
      item.text.includes(q) ||
      item.category.includes(q) ||
      item.source.includes(q) ||
      (item.explanation && item.explanation.includes(q));
    return matchCategory && matchQuery;
  });

  const copyDua = async (item: DuaItem) => {
    try {
      await navigator.clipboard.writeText(`${item.text}\n(${item.source})`);
      setCopiedId(item.id);
      showToast('تم نسخ نص الدعاء.');
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('تعذر النسخ التلقائي.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
          الأدعية المأثورة
        </h1>
        <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
          مكتبة منظمة للأدعية من القرآن الكريم والسنة النبوية وأدعية الأنبياء والرسل
        </p>
      </div>

      {/* Search & Categories */}
      <div className="space-y-4">
        <div className="relative max-w-xl">
          <Search className="w-4 h-4 text-[#6B7670] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في الأدعية أو المواضيع..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-white dark:bg-[#131F1A] text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['الكل', ...DUA_CATEGORIES].map((cat) => {
            const active = cat === selectedCategory;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0E4D38] text-white'
                    : 'bg-white dark:bg-[#131F1A] border border-[#E5DDD0] dark:border-[#243830] text-[#37463F] dark:text-[#D5DDD8]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dua Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-10 text-center text-sm text-[#6B7670]">
          لا توجد أدعية مطابقة لبحثك.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((dua) => {
            const saved = isBookmarked('dua', dua.id);
            return (
              <article
                key={dua.id}
                className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 sm:p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F]">
                    {dua.category} · {dua.source}
                  </div>
                  <p className="font-amiri text-xl sm:text-2xl leading-loose text-[#1C2420] dark:text-[#F4EFE6]">
                    {dua.text}
                  </p>
                  {dua.explanation && (
                    <p className="text-xs sm:text-sm text-[#57655E] dark:text-[#B4C0BA] leading-relaxed">
                      {dua.explanation}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#EFE9DC] dark:border-[#22332C] flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => copyDua(dua)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DFD6C5] dark:border-[#2A3F36] text-xs font-medium hover:bg-[#FAF7F0] dark:hover:bg-[#1A2B24] transition-colors"
                  >
                    {copiedId === dua.id ? <Check className="w-3.5 h-3.5 text-[#0E4D38]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === dua.id ? 'تم النسخ' : 'نسخ'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        type: 'dua',
                        itemId: dua.id,
                        title: dua.category,
                        subtitle: dua.text,
                        reference: dua.source,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      saved
                        ? 'bg-[#B08D3B]/15 text-[#8A6D29] dark:text-[#E7CFA0]'
                        : 'border border-[#DFD6C5] dark:border-[#2A3F36] hover:bg-[#FAF7F0] dark:hover:bg-[#1A2B24]'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{saved ? 'محفوظ' : 'حفظ'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
