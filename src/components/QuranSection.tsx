import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  Bookmark,
  Play,
  Pause,
  Repeat,
  Volume2,
  BookOpen,
  Moon,
  Sun,
  ChevronRight,
  ChevronLeft,
  Info,
  Loader2,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';

interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

interface AyahItem {
  number: number; // global ayah number
  numberInSurah: number;
  text: string;
  tafsir: string;
  audio: string;
  juz: number;
  page: number;
}

interface SearchHit {
  number: number;
  text: string;
  numberInSurah: number;
  surah: {
    number: number;
    name: string;
  };
}

const DEFAULT_RECITERS = [
  { id: 'ar.alafasy', name: 'مشاري راشد العفاسي' },
  { id: 'ar.abdulbasitmurattal', name: 'عبد الباسط عبد الصمد (مرتل)' },
  { id: 'ar.husary', name: 'محمود خليل الحصري' },
  { id: 'ar.minshawi', name: 'محمد صديق المنشاوي' },
  { id: 'ar.mahermuaiqly', name: 'ماهر المعيقلي' },
];

export const QuranSection: React.FC = () => {
  const {
    quranFontSize,
    setQuranFontSize,
    preferredReciter,
    setPreferredReciter,
    nightMode,
    setNightMode,
    toggleBookmark,
    isBookmarked,
    saveProgress,
    progressList,
    customContent,
    showToast,
  } = useApp();

  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<number>(() => {
    const last = progressList.find((p) => p.itemType === 'quran_last_read');
    const parsed = last ? parseInt(last.itemId, 10) : 1;
    return isNaN(parsed) || parsed < 1 || parsed > 114 ? 1 : parsed;
  });
  const [selectedJuz, setSelectedJuz] = useState<number>(1);
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loadingSurahList, setLoadingSurahList] = useState(true);
  const [loadingAyahs, setLoadingAyahs] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [surahFilter, setSurahFilter] = useState('');
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchHit[]>([]);
  const [searchingQuran, setSearchingQuran] = useState(false);

  const [showTafsir, setShowTafsir] = useState(true);
  const [mushafDark, setMushafDark] = useState(false);

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingAyahIndex, setPlayingAyahIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [repeatVerse, setRepeatVerse] = useState(false);
  const repeatRef = useRef(repeatVerse);
  repeatRef.current = repeatVerse;

  // Merge custom reciters added by Admin if any
  const reciterOptions = [
    ...DEFAULT_RECITERS,
    ...customContent
      .filter((c) => c.contentType === 'reciter' && c.mediaUrl)
      .map((c) => ({ id: c.mediaUrl as string, name: c.title })),
  ];

  // Fetch 114 Surahs list from AlQuran.cloud
  useEffect(() => {
    setLoadingSurahList(true);
    fetch('https://api.alquran.cloud/v1/surah')
      .then((res) => res.json())
      .then((json) => {
        if (json?.code === 200 && Array.isArray(json.data)) {
          setSurahs(json.data);
        } else {
          setApiError('تعذر تحميل قائمة السور من المصدر القرآني الموثق.');
        }
      })
      .catch(() => {
        setApiError('حدث خطأ في الاتصال بمصدر القرآن الكريم. يرجى التحقق من الشبكة.');
      })
      .finally(() => setLoadingSurahList(false));
  }, []);

  // Fetch Surah Uthmani text + Tafsir Al-Muyassar + Audio
  useEffect(() => {
    const controller = new AbortController();
    setLoadingAyahs(true);
    setApiError(null);
    stopAudio();

    const editionUrl = `https://api.alquran.cloud/v1/surah/${selectedSurah}/editions/quran-uthmani,ar.muyassar,${preferredReciter}`;

    fetch(editionUrl, { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (json?.code === 200 && Array.isArray(json.data) && json.data.length >= 2) {
          const uthmani = json.data[0]?.ayahs || [];
          const muyassar = json.data[1]?.ayahs || [];
          const audioEd = json.data[2]?.ayahs || [];

          const combined: AyahItem[] = uthmani.map((a: any, idx: number) => ({
            number: a.number,
            numberInSurah: a.numberInSurah,
            text: a.text,
            tafsir: muyassar[idx]?.text || '',
            audio: audioEd[idx]?.audio || '',
            juz: a.juz,
            page: a.page,
          }));

          setAyahs(combined);
          if (combined[0]?.juz) {
            setSelectedJuz(combined[0].juz);
          }
        } else {
          setApiError('تعذر جلب آيات السورة من الخادم المعتمد.');
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setApiError('تعذر الاتصال بواجهة القرآن الكريم الموثقة.');
        }
      })
      .finally(() => setLoadingAyahs(false));

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSurah, preferredReciter]);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    setIsPlaying(false);
    setPlayingAyahIndex(null);
  };

  const playAyahAtIndex = (index: number) => {
    const item = ayahs[index];
    if (!item || !item.audio) {
      showToast('التلاوة الصوتية غير متوفرة لهذه الآية حاليًا.');
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    const audio = audioRef.current;
    audio.src = item.audio;
    audio.onended = () => {
      if (repeatRef.current) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else if (index + 1 < ayahs.length) {
        playAyahAtIndex(index + 1);
      } else {
        setIsPlaying(false);
        setPlayingAyahIndex(null);
      }
    };

    audio
      .play()
      .then(() => {
        setPlayingAyahIndex(index);
        setIsPlaying(true);
      })
      .catch(() => {
        setIsPlaying(false);
      });
  };

  const togglePlayPause = () => {
    if (!audioRef.current || playingAyahIndex === null) {
      if (ayahs.length > 0) playAyahAtIndex(0);
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleJuzJump = async (juzNum: number) => {
    setSelectedJuz(juzNum);
    try {
      const res = await fetch(`https://api.alquran.cloud/v1/juz/${juzNum}/quran-uthmani`);
      const json = await res.json();
      const firstAyah = json?.data?.ayahs?.[0];
      if (firstAyah?.surah?.number) {
        setSelectedSurah(firstAyah.surah.number);
      }
    } catch {
      showToast('تعذر الانتقال إلى الجزء المحدد.');
    }
  };

  const handleGlobalSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearchQuery.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    setSearchingQuran(true);
    try {
      const res = await fetch(
        `https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/quran-simple-clean`
      );
      const json = await res.json();
      if (json?.code === 200 && Array.isArray(json?.data?.matches)) {
        setSearchResults(json.data.matches.slice(0, 30));
      } else {
        setSearchResults([]);
        showToast('لم يتم العثور على نتائج مطابقة في النص القرآني.');
      }
    } catch {
      showToast('تعذر إجراء البحث القرآني حاليًا.');
    } finally {
      setSearchingQuran(false);
    }
  };

  const currentSurahMeta = surahs.find((s) => s.number === selectedSurah);

  const handleSaveReadingPosition = async () => {
    await saveProgress({
      itemType: 'quran_last_read',
      itemId: String(selectedSurah),
      title: currentSurahMeta?.name || `سورة رقم ${selectedSurah}`,
      completed: true,
    });
    showToast(`تم حفظ موضع القراءة: ${currentSurahMeta?.name || ''}`);
  };

  const filteredSurahs = surahs.filter(
    (s) =>
      s.name.includes(surahFilter.trim()) ||
      String(s.number) === surahFilter.trim()
  );

  const isDarkSurface = nightMode || mushafDark;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Verification Notice */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <div>
          <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            القرآن الكريم
          </h1>
          <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
            المصحف الشريف كاملًا بالرسم العثماني · التفسير الميسر · تلاوات صوتية موثقة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveReadingPosition}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#0E4D38]/30 dark:border-[#D4AF5F]/35 text-xs font-semibold text-[#0E4D38] dark:text-[#E7CFA0] hover:bg-[#0E4D38]/5 transition-colors"
          >
            <Bookmark className="w-4 h-4" />
            <span>حفظ موضع القراءة</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMushafDark((v) => !v);
              setNightMode(!nightMode);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-white dark:bg-[#14201B] text-xs font-medium text-[#1C2420] dark:text-[#EAE3D5]"
          >
            {isDarkSurface ? <Sun className="w-4 h-4 text-[#E7CFA0]" /> : <Moon className="w-4 h-4" />}
            <span>{isDarkSurface ? 'الوضع النهاري للمصحف' : 'وضع القراءة الليلية'}</span>
          </button>
        </div>
      </div>

      {/* Search Across the Entire Quran */}
      <form
        onSubmit={handleGlobalSearch}
        className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-4 flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6B7670] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={globalSearchQuery}
            onChange={(e) => setGlobalSearchQuery(e.target.value)}
            placeholder="ابحث بكلمة أو عبارة في آيات القرآن الكريم..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm focus:outline-2 focus:outline-[#0E4D38]"
          />
        </div>
        <button
          type="submit"
          disabled={searchingQuran}
          className="px-6 py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-sm font-medium transition-colors disabled:opacity-60"
        >
          {searchingQuran ? 'جاري البحث...' : 'بحث في المصحف'}
        </button>
      </form>

      {searchResults.length > 0 && (
        <div className="rounded-2xl border border-[#DFD6C5] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              نتائج البحث في القرآن الكريم ({searchResults.length})
            </h2>
            <button
              type="button"
              onClick={() => setSearchResults([])}
              className="text-xs text-[#6B7670] hover:text-[#1C2420] dark:hover:text-white"
            >
              إغلاق النتائج
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto">
            {searchResults.map((hit) => (
              <button
                key={hit.number}
                type="button"
                onClick={() => {
                  setSelectedSurah(hit.surah.number);
                  setSearchResults([]);
                }}
                className="text-right p-3.5 rounded-xl border border-[#EFE9DC] dark:border-[#243830] bg-[#FAF7F0] dark:bg-[#182620] hover:border-[#0E4D38]/40 transition-colors"
              >
                <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F] mb-1">
                  {hit.surah.name} · الآية {hit.numberInSurah}
                </div>
                <p className="font-amiri text-lg text-[#1C2420] dark:text-[#F4EFE6]">
                  {hit.text}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Split Layout: Surah/Juz Index + Digital Mushaf Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar: 114 Surahs & 30 Juz */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-4 space-y-4">
          <div className="space-y-3">
            <label htmlFor="juz-select" className="block text-xs font-semibold text-[#57655E] dark:text-[#B4C0BA]">
              الانتقال حسب الجزء (30 جزءًا)
            </label>
            <select
              id="juz-select"
              value={selectedJuz}
              onChange={(e) => handleJuzJump(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((juz) => (
                <option key={juz} value={juz}>
                  الجزء رقم {juz}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#6B7670] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={surahFilter}
              onChange={(e) => setSurahFilter(e.target.value)}
              placeholder="تصفية السور بالاسم أو الرقم..."
              className="w-full pr-9 pl-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
            />
          </div>

          {loadingSurahList ? (
            <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#6B7670]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>جاري تحميل السور...</span>
            </div>
          ) : (
            <div className="max-h-[540px] overflow-y-auto space-y-1.5 pl-1">
              {filteredSurahs.map((s) => {
                const active = s.number === selectedSurah;
                return (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => setSelectedSurah(s.number)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-right transition-colors ${
                      active
                        ? 'bg-[#0E4D38] text-white'
                        : 'hover:bg-[#FAF7F0] dark:hover:bg-[#192822] text-[#1C2420] dark:text-[#EAE3D5]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-semibold tabular-nums flex items-center justify-center ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#F2ECE1] dark:bg-[#1E3129] text-[#0E4D38] dark:text-[#E7CFA0]'
                        }`}
                      >
                        {s.number}
                      </span>
                      <div>
                        <div className="font-amiri text-base font-bold">{s.name}</div>
                        <div
                          className={`text-[11px] ${
                            active ? 'text-white/80' : 'text-[#6B7670] dark:text-[#9AA8A1]'
                          }`}
                        >
                          {s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · {s.numberOfAyahs} آية
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Mushaf Reader & Audio Controls */}
        <div className="lg:col-span-8 space-y-4">
          {/* Reader Toolbar */}
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-amiri text-2xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
                  {currentSurahMeta?.name || `سورة ${selectedSurah}`}
                </h2>
                {currentSurahMeta && (
                  <p className="text-xs text-[#6B7670] dark:text-[#A9B5AF]">
                    السورة رقم {currentSurahMeta.number} ·{' '}
                    {currentSurahMeta.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} ·{' '}
                    {currentSurahMeta.numberOfAyahs} آية
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={selectedSurah <= 1}
                  onClick={() => setSelectedSurah((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DFD6C5] dark:border-[#2A3F36] text-xs disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>السابقة</span>
                </button>
                <button
                  type="button"
                  disabled={selectedSurah >= 114}
                  onClick={() => setSelectedSurah((s) => Math.min(114, s + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DFD6C5] dark:border-[#2A3F36] text-xs disabled:opacity-40"
                >
                  <span>التالية</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Audio & Display Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-3 border-t border-[#EFE9DC] dark:border-[#22332C]">
              <div>
                <label htmlFor="reciter-select" className="block text-xs text-[#57655E] dark:text-[#B4C0BA] mb-1">
                  القارئ المعتمد
                </label>
                <select
                  id="reciter-select"
                  value={preferredReciter}
                  onChange={(e) => setPreferredReciter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-xs"
                >
                  {reciterOptions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="quran-font-range" className="flex justify-between text-xs text-[#57655E] dark:text-[#B4C0BA] mb-1">
                  <span>حجم الخط القرآني</span>
                  <span className="tabular-nums">{quranFontSize}px</span>
                </label>
                <input
                  id="quran-font-range"
                  type="range"
                  min={20}
                  max={42}
                  value={quranFontSize}
                  onChange={(e) => setQuranFontSize(Number(e.target.value))}
                  className="w-full accent-[#0E4D38]"
                />
              </div>

              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-xs font-medium transition-colors"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'إيقاف مؤقت' : 'استماع للسورة'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRepeatVerse((r) => !r)}
                  title="تكرار الآية الحالية"
                  className={`px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1 transition-colors ${
                    repeatVerse
                      ? 'bg-[#B08D3B] border-[#B08D3B] text-white'
                      : 'border-[#DFD6C5] dark:border-[#2A3F36] text-[#4A5851] dark:text-[#C5D0CA]'
                  }`}
                >
                  <Repeat className="w-4 h-4" />
                  <span>تكرار</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTafsir((t) => !t)}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                    showTafsir
                      ? 'bg-[#0E4D38]/10 border-[#0E4D38]/30 text-[#0E4D38] dark:text-[#E7CFA0]'
                      : 'border-[#DFD6C5] dark:border-[#2A3F36] text-[#57655E]'
                  }`}
                >
                  التفسير
                </button>
              </div>
            </div>
          </div>

          {/* Bismillah Banner (except At-Tawbah #9 and Al-Fatihah #1 where it's verse 1) */}
          {selectedSurah !== 9 && selectedSurah !== 1 && (
            <div className="rounded-2xl border border-[#DFD6C5] dark:border-[#243830] bg-[#FAF7F0] dark:bg-[#131F1A] py-4 text-center">
              <p className="font-amiri text-2xl sm:text-3xl text-[#0E4D38] dark:text-[#E7CFA0]">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
            </div>
          )}

          {/* Verses List */}
          {apiError ? (
            <div className="rounded-2xl border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-6 text-center text-sm text-red-800 dark:text-red-200">
              {apiError}
            </div>
          ) : loadingAyahs ? (
            <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] py-20 flex flex-col items-center justify-center gap-3 text-sm text-[#57655E]">
              <Loader2 className="w-6 h-6 animate-spin text-[#0E4D38]" />
              <span>جاري تحميل آيات المصحف الشريف والتفسير الميسر...</span>
            </div>
          ) : (
            <div className="space-y-3">
              {ayahs.map((ayah, idx) => {
                const isActiveAyah = playingAyahIndex === idx;
                const bookmarked = isBookmarked('quran', `${selectedSurah}:${ayah.numberInSurah}`);
                return (
                  <article
                    key={ayah.number}
                    className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
                      isActiveAyah
                        ? 'border-[#B08D3B] bg-[#FAF5E8] dark:bg-[#1B2B23]'
                        : 'border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#F2ECE1] dark:border-[#1E2F28] text-xs text-[#6B7670] dark:text-[#A9B5AF]">
                      <div className="flex items-center gap-2 tabular-nums">
                        <span className="font-semibold text-[#0E4D38] dark:text-[#E7CFA0]">
                          الآية {ayah.numberInSurah}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>الجزء {ayah.juz}</span>
                        <span aria-hidden="true">·</span>
                        <span>صفحة {ayah.page}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => playAyahAtIndex(idx)}
                          aria-label={`استماع للآية ${ayah.numberInSurah}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-[#0E4D38]/10 text-[#0E4D38] dark:text-[#E7CFA0] transition-colors"
                        >
                          <Volume2 className="w-4 h-4" />
                          <span>استماع</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleBookmark({
                              type: 'quran',
                              itemId: `${selectedSurah}:${ayah.numberInSurah}`,
                              title: `${currentSurahMeta?.name || 'سورة'} — الآية ${ayah.numberInSurah}`,
                              subtitle: ayah.text,
                              reference: `الجزء ${ayah.juz} · صفحة ${ayah.page}`,
                            })
                          }
                          aria-label="حفظ الآية في المفضلة"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors ${
                            bookmarked
                              ? 'bg-[#B08D3B]/15 text-[#8A6D29] dark:text-[#E7CFA0]'
                              : 'hover:bg-[#F2ECE1] dark:hover:bg-[#1E2F28]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                          <span>{bookmarked ? 'محفوظة' : 'حفظ'}</span>
                        </button>
                      </div>
                    </div>

                    <p
                      style={{ fontSize: `${quranFontSize}px` }}
                      className="mushaf-text text-[#1C2420] dark:text-[#F7F2E8] text-right"
                    >
                      {ayah.text}{' '}
                      <span className="inline-block text-[#B08D3B] text-[0.75em] mx-1 tabular-nums">
                        ﴿{ayah.numberInSurah}﴾
                      </span>
                    </p>

                    {showTafsir && ayah.tafsir && (
                      <div className="mt-4 pt-3 border-t border-[#F2ECE1] dark:border-[#1E2F28] text-xs sm:text-sm text-[#4A5851] dark:text-[#C5D0CA] leading-relaxed flex items-start gap-2">
                        <Info className="w-4 h-4 text-[#0E4D38] dark:text-[#D4AF5F] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-[#0E4D38] dark:text-[#E7CFA0]">
                            التفسير الميسر:{' '}
                          </span>
                          {ayah.tafsir}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          <div className="rounded-xl border border-[#E5DDD0] dark:border-[#243830] bg-[#FAF7F0] dark:bg-[#131F1A] p-4 flex items-center gap-2 text-xs text-[#6B7670] dark:text-[#A9B5AF]">
            <BookOpen className="w-4 h-4 shrink-0 text-[#0E4D38] dark:text-[#D4AF5F]" />
            <span>
              المصدر المعتمد للنص القرآني بالرسم العثماني والتفسير الميسر والتلاوات الصوتية: واجهة بيانات القرآن الكريم الموثقة.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
