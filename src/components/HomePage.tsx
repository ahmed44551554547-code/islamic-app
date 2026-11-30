import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  HeartHandshake,
  Compass,
  Calendar,
  GraduationCap,
  Droplets,
  Sparkles,
  ScrollText,
  Library,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { WORLD_LOCATIONS } from '../data/locations';
import { SectionId } from '../types';

interface HeroSlide {
  id: string;
  image: string;
  landmark: string;
  city: string;
  title: string;
  description: string;
  ctaLabel: string;
  targetSection: SectionId;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'kaaba',
    image: '/src/assets/images/hero_kaaba_makkah_1795998174092.jpg',
    landmark: 'المسجد الحرام',
    city: 'مكة المكرمة · المملكة العربية السعودية',
    title: 'قِبلة المسلمين ومهبط الوحي',
    description:
      'ابدأ رحلتك الإيمانية مع المصحف الشريف كاملًا، والأذكار اليومية المأثورة، واتجاه القبلة الدقيق من أي مكان في العالم.',
    ctaLabel: 'افتح القرآن الكريم',
    targetSection: 'quran',
  },
  {
    id: 'alaqsa',
    image: '/src/assets/images/hero_alaqsa_jerusalem_1795998174925.jpg',
    landmark: 'المسجد الأقصى المبارك',
    city: 'القدس الشريف · فلسطين',
    title: 'أولى القبلتين ومسرى النبي ﷺ',
    description:
      'استكشف قصص الأنبياء والرسل، وسير الصحابة والأمم السابقة، في عرض تاريخي رصين وموثق بالمصادر القرآنية والنبوية.',
    ctaLabel: 'اقرأ قصص الأنبياء',
    targetSection: 'prophets',
  },
  {
    id: 'alazhar',
    image: '/src/assets/images/hero_alazhar_cairo_1795998176527.jpg',
    landmark: 'الجامع الأزهر الشريف',
    city: 'القاهرة · جمهورية مصر العربية',
    title: 'منارة العلم الشرعي والوسطية',
    description:
      'تعلّم العقيدة والفقه والسيرة النبوية والأخلاق الإسلامية وفق منهج متدرج من المبتدئ إلى المتقدم مع اختبارات معرفية.',
    ctaLabel: 'ادخل إلى تعلم دينك',
    targetSection: 'education',
  },
];

const SERVICE_CARDS: {
  id: SectionId;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'quran',
    title: 'القرآن الكريم',
    subtitle: '114 سورة بالرسم العثماني مع التفسير الميسر والتلاوات الصوتية والبحث.',
    icon: BookOpen,
  },
  {
    id: 'adhkar',
    title: 'الأذكار اليومية',
    subtitle: 'أذكار الصباح والمساء والنوم وما بعد الصلاة مع عداد تفاعلي ومصادر موثقة.',
    icon: HeartHandshake,
  },
  {
    id: 'duas',
    title: 'الأدعية المأثورة',
    subtitle: 'أدعية القرآن والسنة والأنبياء والشفاء والرزق وتفريج الكرب.',
    icon: ScrollText,
  },
  {
    id: 'tasbih',
    title: 'السبحة الإلكترونية',
    subtitle: 'تسبيح مريح بأهداف قابلة للتخصيص وإحصاءات يومية وحفظ الجلسات.',
    icon: Sparkles,
  },
  {
    id: 'qibla',
    title: 'اتجاه القبلة',
    subtitle: 'بوصلة دقيقة لحساب اتجاه الكعبة المشرفة حسب موقعك الجغرافي.',
    icon: Compass,
  },
  {
    id: 'calendar',
    title: 'التقويم الهجري والمواقيت',
    subtitle: 'التقويم الهجري الشهري والمناسبات الإسلامية ومواقيت الصلاة لمدينتك.',
    icon: Calendar,
  },
  {
    id: 'education',
    title: 'تعلم دينك',
    subtitle: 'دروس منهجية في العقيدة والفقه والسيرة والأخلاق مع تقييمات تفاعلية.',
    icon: GraduationCap,
  },
  {
    id: 'wudu',
    title: 'تعليم الوضوء',
    subtitle: 'شرح عملي مصور خطوة بخطوة مع الشروط والنواقض والأخطاء الشائعة.',
    icon: Droplets,
  },
  {
    id: 'prayer',
    title: 'تعليم الصلاة',
    subtitle: 'الشروط والأركان والواجبات والسنن وكيفية أداء الصلاة وسجود السهو.',
    icon: BookOpen,
  },
  {
    id: 'prophets',
    title: 'قصص الأنبياء والرسل',
    subtitle: 'صفحات مستقلة لجميع الأنبياء الـ25 مع الآيات والعبر والخط الزمني.',
    icon: ScrollText,
  },
  {
    id: 'stories',
    title: 'القصص الإسلامية',
    subtitle: 'قصص الصحابة والصحابيات والتابعين والأمم السابقة والمعجزات.',
    icon: HeartHandshake,
  },
  {
    id: 'library',
    title: 'المكتبة الإسلامية',
    subtitle: 'أمهات الكتب الموثوقة في التفسير والحديث والفقه والعقيدة والسيرة.',
    icon: Library,
  },
];

interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export const HomePage: React.FC = () => {
  const {
    setActiveSection,
    selectedLocation,
    setSelectedLocation,
    hijriAdjustment,
    setSelectedProphetId,
  } = useApp();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [timings, setTimings] = useState<PrayerTimings | null>(null);
  const [hijriLabel, setHijriLabel] = useState<string>('');
  const [gregorianLabel, setGregorianLabel] = useState<string>('');

  // Auto-rotate hero scenes smoothly
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Fetch live prayer times & Hijri date for user's selected location
  useEffect(() => {
    const now = new Date();
    const gFormatted = new Intl.DateTimeFormat('ar-SA', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(now);
    setGregorianLabel(gFormatted);

    const adjustedDate = new Date(now.getTime() + hijriAdjustment * 86400000);
    try {
      const hFormatted = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(adjustedDate);
      setHijriLabel(hFormatted);
    } catch {
      setHijriLabel('التقويم الهجري');
    }

    const controller = new AbortController();
    const ts = Math.floor(now.getTime() / 1000);
    fetch(
      `https://api.aladhan.com/v1/timings/${ts}?latitude=${selectedLocation.lat}&longitude=${selectedLocation.lng}&method=${selectedLocation.method}&adjustment=${hijriAdjustment}`,
      { signal: controller.signal }
    )
      .then((res) => res.json())
      .then((json) => {
        if (json?.code === 200 && json?.data?.timings) {
          const t = json.data.timings;
          setTimings({
            Fajr: t.Fajr,
            Sunrise: t.Sunrise,
            Dhuhr: t.Dhuhr,
            Asr: t.Asr,
            Maghrib: t.Maghrib,
            Isha: t.Isha,
          });
          if (json?.data?.date?.hijri) {
            const h = json.data.date.hijri;
            setHijriLabel(`${h.day} ${h.month.ar} ${h.year} هـ`);
          }
        }
      })
      .catch(() => {
        // Silent fallback keeps local Hijri formatting active
      });

    return () => controller.abort();
  }, [selectedLocation, hijriAdjustment]);

  const slide = HERO_SLIDES[currentSlide];

  return (
    <div className="space-y-12 pb-16">
      {/* Rotating 3-Scene Architectural Hero */}
      <section
        aria-label="المعالم الإسلامية الرئيسية"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative w-full h-[520px] sm:h-[580px] overflow-hidden bg-[#0A1F17]"
      >
        {HERO_SLIDES.map((item, idx) => (
          <div
            key={item.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={item.image}
              alt={item.landmark}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071912]/95 via-[#071912]/55 to-[#071912]/25" />
          </div>
        ))}

        <div className="relative z-20 max-w-7xl mx-auto h-full px-4 sm:px-6 flex flex-col justify-end pb-12 sm:pb-14">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#E7CFA0]">
              <span>{slide.landmark}</span>
              <span aria-hidden="true">·</span>
              <span>{slide.city}</span>
            </div>

            <h1 className="font-amiri text-3xl sm:text-5xl font-bold text-[#FAF7F0] leading-tight text-balance">
              {slide.title}
            </h1>

            <p className="text-sm sm:text-base text-[#E6E0D4] leading-relaxed max-w-xl">
              {slide.description}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setActiveSection(slide.targetSection)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#B08D3B] hover:bg-[#9B7A2E] text-white text-sm font-semibold transition-colors"
              >
                <span>{slide.ctaLabel}</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('qibla')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#FAF7F0]/35 bg-[#0A1F17]/50 hover:bg-[#0A1F17]/75 text-[#FAF7F0] text-sm font-medium transition-colors"
              >
                <Compass className="w-4 h-4 text-[#E7CFA0]" />
                <span>اتجاه القبلة</span>
              </button>
            </div>
          </div>

          {/* Manual Carousel Controls */}
          <div className="mt-8 flex items-center justify-between border-t border-white/15 pt-4">
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    idx === currentSlide
                      ? 'bg-white/20 text-white font-semibold'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {item.landmark}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="المشهد السابق"
                onClick={() =>
                  setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                className="w-9 h-9 rounded-lg border border-white/25 bg-black/25 hover:bg-black/45 text-white flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="المشهد التالي"
                onClick={() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                className="w-9 h-9 rounded-lg border border-white/25 bg-black/25 hover:bg-black/45 text-white flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Regional Date & Prayer Times Operational Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-30">
        <div className="rounded-2xl border border-[#DFD6C5] dark:border-[#243830] bg-white dark:bg-[#131F1A] shadow-sm p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-[#EFE9DC] dark:border-[#22332C]">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7670] dark:text-[#A9B5AF]">
                <span>التاريخ الهجري والميلادي</span>
                <span aria-hidden="true">·</span>
                <span>{gregorianLabel}</span>
              </div>
              <p className="font-amiri text-xl sm:text-2xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
                {hijriLabel}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="home-city-select" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A5851] dark:text-[#C5D0CA]">
                <MapPin className="w-4 h-4 text-[#0E4D38] dark:text-[#D4AF5F]" />
                <span>المدينة:</span>
              </label>
              <select
                id="home-city-select"
                value={selectedLocation.id}
                onChange={(e) => {
                  const found = WORLD_LOCATIONS.find((l) => l.id === e.target.value);
                  if (found) setSelectedLocation(found);
                }}
                className="px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm text-[#1C2420] dark:text-[#F4EFE6]"
              >
                {WORLD_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.city} — {loc.country}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setActiveSection('calendar')}
                className="px-3.5 py-2 rounded-xl border border-[#0E4D38]/25 dark:border-[#D4AF5F]/35 text-xs font-medium text-[#0E4D38] dark:text-[#E7CFA0] hover:bg-[#0E4D38]/5 transition-colors"
              >
                التقويم الكامل
              </button>
            </div>
          </div>

          <div className="pt-4">
            <div className="flex items-center gap-2 text-xs text-[#6B7670] dark:text-[#A9B5AF] mb-3">
              <Clock className="w-3.5 h-3.5" />
              <span>مواقيت الصلاة اليوم في {selectedLocation.city}</span>
            </div>
            {timings ? (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {[
                  { label: 'الفجر', time: timings.Fajr },
                  { label: 'الشروق', time: timings.Sunrise },
                  { label: 'الظهر', time: timings.Dhuhr },
                  { label: 'العصر', time: timings.Asr },
                  { label: 'المغرب', time: timings.Maghrib },
                  { label: 'العشاء', time: timings.Isha },
                ].map((p) => (
                  <div
                    key={p.label}
                    className="rounded-xl bg-[#FAF7F0] dark:bg-[#192822] border border-[#EAE2D3] dark:border-[#263B32] px-3 py-2.5 text-center"
                  >
                    <div className="text-xs text-[#637069] dark:text-[#AAB6B0]">{p.label}</div>
                    <div className="text-base font-semibold text-[#1C2420] dark:text-[#F4EFE6] tabular-nums mt-0.5">
                      {p.time}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#6B7670] dark:text-[#A9B5AF]">
                جاري تحميل مواقيت الصلاة المعتمدة لمدينة {selectedLocation.city}...
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Organized Navigation Cards for All Major Islamic Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#E5DDD0] dark:border-[#22332C] pb-4">
          <div>
            <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              أقسام الموسوعة وخدماتها
            </h2>
            <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
              بوابتك الشاملة للقرآن الكريم والعبادات اليومية والتعلم الشرعي الموثق
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveSection(card.id)}
                className="group text-right rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 hover:border-[#0E4D38]/50 dark:hover:border-[#D4AF5F]/50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#0E4D38]/8 dark:bg-[#1D322A] text-[#0E4D38] dark:text-[#E7CFA0] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#1C2420] dark:text-[#F4EFE6] group-hover:text-[#0E4D38] dark:group-hover:text-[#E7CFA0] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5A6860] dark:text-[#B4C0BA] mt-1.5 leading-relaxed">
                    {card.subtitle}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E4D38] dark:text-[#D4AF5F] mt-4">
                  <span>الدخول للقسم</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editorial Feature Pair: Prophets Stories & Islamic Library */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] overflow-hidden flex flex-col">
          <div className="h-56 overflow-hidden bg-[#13261E]">
            <img
              src="/src/assets/images/story_prophets_landscape_1795998175011.jpg"
              alt="مشهد طبيعي تعبيري لقصص الأنبياء"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F]">
                سلسلة قرآنية موثقة · 25 نبيًا ورسولًا
              </div>
              <h3 className="font-amiri text-2xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
                قصص الأنبياء والرسل عليهم السلام
              </h3>
              <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] leading-relaxed">
                عرض تاريخي وإيماني منضبط بالقرآن الكريم والسنة الصحيحة، مع مراعاة الضوابط الشرعية بعدم تجسيد الأنبياء، وتقديم الدروس والعبر والخط الزمني لكل نبي.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedProphetId(null);
                  setActiveSection('prophets');
                }}
                className="px-4 py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-xs sm:text-sm font-medium transition-colors"
              >
                تصفح جميع القصص
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedProphetId('ibrahim');
                  setActiveSection('prophets');
                }}
                className="px-4 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] text-xs sm:text-sm font-medium text-[#1C2420] dark:text-[#EAE3D5] hover:bg-[#FAF7F0] dark:hover:bg-[#1A2B24] transition-colors"
              >
                قصة إبراهيم عليه السلام
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] overflow-hidden flex flex-col">
          <div className="h-56 overflow-hidden bg-[#13261E]">
            <img
              src="/src/assets/images/islamic_library_manuscript_1795998177128.jpg"
              alt="المكتبة الإسلامية والمخطوطات التراثية"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F]">
                التعليم الشرعي المتكامل · العقيدة والفقه والسيرة والأخلاق
              </div>
              <h3 className="font-amiri text-2xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
                تعلم دينك والمكتبة الإسلامية
              </h3>
              <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] leading-relaxed">
                مسارات تعليمية متدرجة من الأساسيات إلى المستويات المتقدمة، تشمل تعليم الوضوء والصلاة خطوة بخطوة، وتصفح أمهات المصادر العلمية المعتمدة.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveSection('education')}
                className="px-4 py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-xs sm:text-sm font-medium transition-colors"
              >
                ابدأ مسار تعلم دينك
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('library')}
                className="px-4 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] text-xs sm:text-sm font-medium text-[#1C2420] dark:text-[#EAE3D5] hover:bg-[#FAF7F0] dark:hover:bg-[#1A2B24] transition-colors"
              >
                تصفح المكتبة الإسلامية
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
