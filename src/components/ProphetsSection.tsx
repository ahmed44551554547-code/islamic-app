import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Film,
  Info,
  Play,
  Square,
  Search,
  Volume2,
} from 'lucide-react';
import { PROPHETS_STORIES } from '../data/prophets';
import { useApp } from '../contexts/AppContext';
import { ProphetStory } from '../types';

function getSceneImage(scene: ProphetStory['visualScene']): string {
  switch (scene) {
    case 'sea':
      return '/src/assets/images/story_sea_parting_landscape_1795998177466.jpg';
    case 'arch':
      return '/src/assets/images/hero_alaqsa_jerusalem_1795998174925.jpg';
    case 'oasis':
    case 'desert':
    case 'mountains':
    default:
      return '/src/assets/images/story_prophets_landscape_1795998175011.jpg';
  }
}

export const ProphetsSection: React.FC = () => {
  const {
    selectedProphetId,
    setSelectedProphetId,
    toggleBookmark,
    isBookmarked,
    saveProgress,
    customContent,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Check if admin attached a verified video URL for any prophet
  const adminVideoMap = useMemo(() => {
    const map: Record<string, string> = {};
    customContent
      .filter((c) => c.contentType === 'prophet_video' && c.mediaUrl)
      .forEach((c) => {
        map[c.category] = c.mediaUrl as string;
      });
    return map;
  }, [customContent]);

  const activeProphet = PROPHETS_STORIES.find((p) => p.id === selectedProphetId) || null;

  const filteredProphets = PROPHETS_STORIES.filter((p) => {
    const q = searchQuery.trim();
    if (!q) return true;
    return p.name.includes(q) || p.title.includes(q) || p.summary.includes(q);
  });

  const stopNarration = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast('متصفحك لا يدعم القراءة الصوتية التلقائية.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.92;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (activeProphet) {
    const saved = isBookmarked('story', `prophet-${activeProphet.id}`);
    const videoUrl = adminVideoMap[activeProphet.id] || activeProphet.verifiedVideoUrl;
    const isSafeVideoUrl =
      typeof videoUrl === 'string' &&
      (videoUrl.startsWith('https://') || videoUrl.startsWith('/'));
    const scenes = activeProphet.storyboardScenes;
    const currentScene = scenes[sceneIdx % scenes.length];

    const markRead = async () => {
      await saveProgress({
        itemType: 'story',
        itemId: `prophet-${activeProphet.id}`,
        title: `قصة نبي الله ${activeProphet.name} ${activeProphet.honorific}`,
        completed: true,
      });
      showToast('تم حفظ إتمام قراءة القصة في سجلك.');
    };

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <button
          type="button"
          onClick={() => {
            stopNarration();
            setSelectedProphetId(null);
            setSceneIdx(0);
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E4D38] dark:text-[#E7CFA0] hover:underline"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى قائمة الأنبياء والرسل (25 نبيًا)</span>
        </button>

        {/* Prophet Header */}
        <article className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE9DC] dark:border-[#22332C] pb-5">
            <div className="space-y-2">
              <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F]">
                الترتيب التاريخي: {activeProphet.order} · الحقبة والموضع: {activeProphet.era}
              </div>
              <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
                نبي الله {activeProphet.name} {activeProphet.honorific}
              </h1>
              <p className="text-base font-semibold text-[#1C2420] dark:text-[#F4EFE6]">
                {activeProphet.title}
              </p>
              <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] leading-relaxed max-w-2xl">
                {activeProphet.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    type: 'story',
                    itemId: `prophet-${activeProphet.id}`,
                    title: `قصة ${activeProphet.name} ${activeProphet.honorific}`,
                    subtitle: activeProphet.title,
                    reference: 'قصص الأنبياء والرسل',
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium ${
                  saved
                    ? 'bg-[#B08D3B]/15 border-[#B08D3B]/40 text-[#8A6D29] dark:text-[#E7CFA0]'
                    : 'border-[#DFD6C5] dark:border-[#2A3F36]'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{saved ? 'محفوظة' : 'حفظ القصة'}</span>
              </button>

              <button
                type="button"
                onClick={markRead}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E4D38] text-white text-xs font-medium"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>تحديد كمقروءة</span>
              </button>
            </div>
          </div>

          {/* Dedicated Respectful Educational Video / Visual Presentation Theater */}
          <section className="rounded-2xl border border-[#DFD6C5] dark:border-[#263B32] bg-[#FAF7F0] dark:bg-[#16241E] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5DDD0] dark:border-[#243830] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
                <Film className="w-4 h-4" />
                <span>العرض المرئي التربوي للقصة</span>
              </div>
              <span className="text-[11px] text-[#6B7670] dark:text-[#AAB6B0]">
                عرض منضبط بالضوابط الشرعية دون تجسيد الأنبياء عليهم السلام
              </span>
            </div>

            {isSafeVideoUrl ? (
              <div className="bg-black aspect-video">
                <video
                  controls
                  src={videoUrl}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="space-y-4 p-5">
                <div className="relative rounded-xl overflow-hidden aspect-video bg-[#0A1F17]">
                  <img
                    src={getSceneImage(activeProphet.visualScene)}
                    alt={currentScene.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071912]/90 via-[#071912]/35 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-5 text-[#FAF7F0] space-y-1.5">
                    <div className="text-xs text-[#E7CFA0]">
                      المشهد {(sceneIdx % scenes.length) + 1} من {scenes.length} · {currentScene.caption}
                    </div>
                    <p className="text-sm sm:text-base leading-relaxed">
                      {currentScene.narration}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {scenes.map((sc, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSceneIdx(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          idx === sceneIdx % scenes.length
                            ? 'bg-[#0E4D38] text-white'
                            : 'bg-white dark:bg-[#131F1A] border border-[#DFD6C5] dark:border-[#2A3F36]'
                        }`}
                      >
                        المشهد {idx + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      isSpeaking
                        ? stopNarration()
                        : speakText(`${activeProphet.name} ${activeProphet.honorific}. ${currentScene.narration}`)
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B08D3B] hover:bg-[#9B7A2E] text-white text-xs font-semibold transition-colors"
                  >
                    {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isSpeaking ? 'إيقاف السرد الصوتي' : 'استماع للسرد التوضيحي'}</span>
                  </button>
                </div>

                <div className="rounded-xl bg-white dark:bg-[#131F1A] border border-[#E5DDD0] dark:border-[#243830] p-3.5 flex items-start gap-2 text-xs text-[#57655E] dark:text-[#B4C0BA]">
                  <Info className="w-4 h-4 text-[#8A6D29] dark:text-[#D4AF5F] shrink-0 mt-0.5" />
                  <span>
                    تنويه: الفيديو الكرتوني الموثق غير متوفر لهذه القصة حاليًا؛ ويُعرض بدلاً منه هذا المسرح البصري التعليمي بالمناظر الطبيعية والتاريخية احترامًا لتعظيم الأنبياء وعدم تصويرهم، ويمكن للإدارة ربط مقطع فيديو موثق من لوحة التحكم.
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Story Chapters */}
          <section className="space-y-5">
            <h2 className="font-amiri text-2xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              فصول القصة القرآنية والتاريخية
            </h2>
            {activeProphet.chapters.map((ch, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#EAE2D3] dark:border-[#243830] p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-amiri text-xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
                    {idx + 1}. {ch.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => speakText(`${ch.title}. ${ch.text}`)}
                    aria-label={`استماع لفصل ${ch.title}`}
                    className="p-1.5 rounded-lg text-[#0E4D38] dark:text-[#D4AF5F] hover:bg-[#0E4D38]/10"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm sm:text-base leading-loose text-[#2A352F] dark:text-[#DCE3DF]">
                  {ch.text}
                </p>
              </div>
            ))}
          </section>

          {/* Timeline */}
          <section className="space-y-3">
            <h2 className="font-amiri text-2xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              الخط الزمني لأبرز الأحداث
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeProphet.timeline.map((t, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#182721] p-4"
                >
                  <div className="text-xs font-bold text-[#8A6D29] dark:text-[#D4AF5F]">
                    {t.stage}
                  </div>
                  <p className="text-sm text-[#1C2420] dark:text-[#F4EFE6] mt-1">
                    {t.event}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Verified Quranic Verses & Hadith */}
          <section className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#E5DDD0] dark:border-[#243830] p-5 space-y-4">
            <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              <span>الشواهد القرآنية والأحاديث الصحيحة</span>
            </h2>
            <div className="space-y-3">
              {activeProphet.verses.map((v, idx) => (
                <div key={idx} className="pb-3 border-b border-[#EAE2D3] dark:border-[#243830] last:border-0 last:pb-0">
                  <p className="font-amiri text-xl text-[#1C2420] dark:text-[#F4EFE6] leading-relaxed">
                    ﴿{v.text}﴾
                  </p>
                  <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F] mt-1">{v.surah}</div>
                </div>
              ))}
              {activeProphet.hadith?.map((h, idx) => (
                <div key={`h-${idx}`} className="pt-2 border-t border-[#EAE2D3] dark:border-[#243830]">
                  <p className="text-sm sm:text-base text-[#1C2420] dark:text-[#F4EFE6] leading-relaxed">
                    «{h.text}»
                  </p>
                  <div className="text-xs text-[#0E4D38] dark:text-[#D4AF5F] mt-1">{h.source}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Lessons & Morals */}
          <section className="space-y-3">
            <h2 className="font-amiri text-2xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              الدروس والعبر المستفادة
            </h2>
            <ul className="space-y-2 text-sm sm:text-base text-[#2A352F] dark:text-[#DCE3DF] list-disc pr-5 leading-relaxed">
              {activeProphet.lessons.map((l, idx) => (
                <li key={idx}>{l}</li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-[#E5DDD0] dark:border-[#22332C] pb-5 space-y-2">
        <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
          قصص الأنبياء والرسل عليهم السلام
        </h1>
        <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] max-w-3xl leading-relaxed">
          مرتبة زمنيًا من آدم عليه السلام إلى خاتم المرسلين محمد ﷺ، مستمدة من القرآن الكريم وصحيح السنة النبوية مع الالتزام التام بعدم تصوير الأنبياء أو تجسيدهم.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#6B7670] absolute right-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ابحث باسم النبي أو عنوان القصة..."
          className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-white dark:bg-[#131F1A] text-sm"
        />
      </div>

      {/* 25 Prophets Chronological Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProphets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setSelectedProphetId(p.id);
              setSceneIdx(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-right rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] hover:border-[#0E4D38]/50 dark:hover:border-[#D4AF5F]/50 overflow-hidden transition-colors flex flex-col justify-between"
          >
            <div className="h-36 w-full overflow-hidden relative bg-[#0A1F17]">
              <img
                src={getSceneImage(p.visualScene)}
                alt={`مشهد طبيعي لقصة ${p.name}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071912]/85 via-[#071912]/30 to-transparent" />
              <div className="absolute bottom-3 right-4 left-4 flex items-end justify-between text-white">
                <div>
                  <div className="text-[11px] text-[#E7CFA0] tabular-nums">
                    {p.order}. {p.era}
                  </div>
                  <h2 className="font-amiri text-2xl font-bold">
                    {p.name} {p.honorific}
                  </h2>
                </div>
              </div>
            </div>

            <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-[#0E4D38] dark:text-[#D4AF5F]">
                  {p.title}
                </div>
                <p className="text-xs text-[#57655E] dark:text-[#B4C0BA] mt-1 leading-relaxed line-clamp-2">
                  {p.summary}
                </p>
              </div>
              <div className="pt-2 text-xs font-semibold text-[#8A6D29] dark:text-[#E7CFA0]">
                قراءة القصة والعرض المرئي
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
