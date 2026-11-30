import React, { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, MapPin, Clock, Sparkles } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { CALCULATION_METHODS, WORLD_LOCATIONS } from '../data/locations';

const HIJRI_MONTHS = [
  { num: 1, name: 'محرم' },
  { num: 2, name: 'صفر' },
  { num: 3, name: 'ربيع الأول' },
  { num: 4, name: 'ربيع الآخر' },
  { num: 5, name: 'جمادى الأولى' },
  { num: 6, name: 'جمادى الآخرة' },
  { num: 7, name: 'رجب' },
  { num: 8, name: 'شعبان' },
  { num: 9, name: 'رمضان' },
  { num: 10, name: 'شوال' },
  { num: 11, name: 'ذو القعدة' },
  { num: 12, name: 'ذو الحجة' },
];

const ISLAMIC_OCCASIONS = [
  { month: 1, day: 1, title: 'رأس السنة الهجرية', note: 'ذكرى الهجرة النبوية المباركة من مكة إلى المدينة.' },
  { month: 1, day: 10, title: 'يوم عاشوراء', note: 'اليوم الذي نجّى الله فيه موسى عليه السلام وقومه، ويُسن صيامه مع التاسع.' },
  { month: 3, day: 12, title: 'مولد النبي ﷺ (شهر ربيع الأول)', note: 'ميلاد خاتم الأنبياء والمرسلين محمد ﷺ.' },
  { month: 7, day: 27, title: 'ذكرى الإسراء والمعراج (المشهور تاريخيًا)', note: 'رحلة النبي ﷺ إلى المسجد الأقصى ثم العروج إلى السماوات العلى.' },
  { month: 8, day: 15, title: 'ليلة النصف من شعبان', note: 'موسم مبارك للاستعداد لشهر رمضان المبارك.' },
  { month: 9, day: 1, title: 'غرة شهر رمضان المبارك', note: 'بداية ركن الصيام ونزول القرآن الكريم.' },
  { month: 9, day: 17, title: 'غزوة بدر الكبرى (2 هـ)', note: 'يوم الفرقان الذي أعز الله فيه الإسلام.' },
  { month: 9, day: 20, title: 'فتح مكة الأعظم (8 هـ)', note: 'دخول مكة وطهارة البيت الحرام.' },
  { month: 9, day: 21, title: 'بداية العشر الأواخر وليلة القدر (الأوتار)', note: 'تحري ليلة القدر التي هي خير من ألف شهر.' },
  { month: 10, day: 1, title: 'عيد الفطر المبارك', note: 'فرحة المسلمين بإتمام صيام شهر رمضان.' },
  { month: 12, day: 9, title: 'يوم عرفة', note: 'أعظم أيام الحج، وصيامه يكفر سنتين لغير الحاج.' },
  { month: 12, day: 10, title: 'عيد الأضحى المبارك', note: 'يوم النحر وتقديم الأضاحي إحياءً لسنة إبراهيم عليه السلام.' },
];

interface CalendarDay {
  hijriDay: number;
  hijriMonth: number;
  hijriYear: number;
  gregorianDate: string;
  weekdayAr: string;
  occasion?: string;
}

export const HijriCalendarSection: React.FC = () => {
  const { selectedLocation, setSelectedLocation, hijriAdjustment, setHijriAdjustment } = useApp();

  const [hijriYear, setHijriYear] = useState<number>(1448);
  const [hijriMonth, setHijriMonth] = useState<number>(6);
  const [days, setDays] = useState<CalendarDay[]>([]);
  const [todayHijri, setTodayHijri] = useState<{ day: number; month: number; year: number; label: string }>({
    day: 1,
    month: 6,
    year: 1448,
    label: '',
  });
  const [todayTimings, setTodayTimings] = useState<Record<string, string> | null>(null);
  const [calcMethod, setCalcMethod] = useState<number>(selectedLocation.method);
  const [loadingCal, setLoadingCal] = useState(false);

  // Sync current Hijri date & today's prayer timings
  useEffect(() => {
    const now = new Date();
    const ts = Math.floor(now.getTime() / 1000);
    fetch(
      `https://api.aladhan.com/v1/timings/${ts}?latitude=${selectedLocation.lat}&longitude=${selectedLocation.lng}&method=${calcMethod}&adjustment=${hijriAdjustment}`
    )
      .then((res) => res.json())
      .then((json) => {
        if (json?.code === 200 && json?.data) {
          setTodayTimings(json.data.timings);
          const h = json.data.date?.hijri;
          if (h) {
            const d = parseInt(h.day, 10);
            const m = h.month.number;
            const y = parseInt(h.year, 10);
            setTodayHijri({
              day: d,
              month: m,
              year: y,
              label: `${d} ${h.month.ar} ${y} هـ`,
            });
            setHijriMonth(m);
            setHijriYear(y);
          }
        }
      })
      .catch(() => {});
  }, [selectedLocation, hijriAdjustment, calcMethod]);

  // Fetch monthly Hijri calendar grid
  useEffect(() => {
    setLoadingCal(true);
    fetch(
      `https://api.aladhan.com/v1/hijriCalendar/${hijriYear}/${hijriMonth}?latitude=${selectedLocation.lat}&longitude=${selectedLocation.lng}&method=${calcMethod}&adjustment=${hijriAdjustment}`
    )
      .then((res) => res.json())
      .then((json) => {
        if (json?.code === 200 && Array.isArray(json.data)) {
          const mapped: CalendarDay[] = json.data.map((entry: any) => {
            const hDay = parseInt(entry.date.hijri.day, 10);
            const hMon = entry.date.hijri.month.number;
            const occ = ISLAMIC_OCCASIONS.find((o) => o.month === hMon && o.day === hDay);
            return {
              hijriDay: hDay,
              hijriMonth: hMon,
              hijriYear: parseInt(entry.date.hijri.year, 10),
              gregorianDate: entry.date.gregorian.date,
              weekdayAr: entry.date.hijri.weekday.ar,
              occasion: occ?.title,
            };
          });
          setDays(mapped);
        }
      })
      .catch(() => {
        // Fallback 30-day grid
        const fallback: CalendarDay[] = Array.from({ length: 30 }, (_, i) => {
          const hDay = i + 1;
          const occ = ISLAMIC_OCCASIONS.find((o) => o.month === hijriMonth && o.day === hDay);
          return {
            hijriDay: hDay,
            hijriMonth,
            hijriYear,
            gregorianDate: '—',
            weekdayAr: '',
            occasion: occ?.title,
          };
        });
        setDays(fallback);
      })
      .finally(() => setLoadingCal(false));
  }, [hijriYear, hijriMonth, selectedLocation, hijriAdjustment, calcMethod]);

  const prevMonth = () => {
    if (hijriMonth === 1) {
      setHijriMonth(12);
      setHijriYear((y) => y - 1);
    } else {
      setHijriMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (hijriMonth === 12) {
      setHijriMonth(1);
      setHijriYear((y) => y + 1);
    } else {
      setHijriMonth((m) => m + 1);
    }
  };

  const monthObj = HIJRI_MONTHS.find((m) => m.num === hijriMonth);
  const gregorianToday = new Intl.DateTimeFormat('ar-SA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-[#E5DDD0] dark:border-[#22332C] pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            التقويم الهجري ومواقيت الصلاة
          </h1>
          <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
            التاريخ الهجري والميلادي، وتقويم رمضان والأعياد، مع إمكانية تعديل الهلال حسب الرؤية المحلية
          </p>
        </div>

        <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#14201B] border border-[#E5DDD0] dark:border-[#243830] px-4 py-2.5 text-xs">
          <div className="text-[#6B7670] dark:text-[#AAB6B0]">{gregorianToday}</div>
          <div className="font-amiri text-lg font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            {todayHijri.label || `${todayHijri.day} ${monthObj?.name || ''} ${todayHijri.year} هـ`}
          </div>
        </div>
      </div>

      {/* Regional & Moon Sighting Adjustment Settings */}
      <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="cal-city" className="flex items-center gap-1.5 text-xs font-semibold text-[#57655E] dark:text-[#B4C0BA] mb-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>البلد والمدينة</span>
          </label>
          <select
            id="cal-city"
            value={selectedLocation.id}
            onChange={(e) => {
              const found = WORLD_LOCATIONS.find((l) => l.id === e.target.value);
              if (found) {
                setSelectedLocation(found);
                setCalcMethod(found.method);
              }
            }}
            className="w-full px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
          >
            {WORLD_LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.city} — {loc.country}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="cal-method" className="flex items-center gap-1.5 text-xs font-semibold text-[#57655E] dark:text-[#B4C0BA] mb-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>طريقة حساب المواقيت</span>
          </label>
          <select
            id="cal-method"
            value={calcMethod}
            onChange={(e) => setCalcMethod(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
          >
            {CALCULATION_METHODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="hijri-adj" className="block text-xs font-semibold text-[#57655E] dark:text-[#B4C0BA] mb-1.5">
            تعديل رؤية الهلال (بالأيام)
          </label>
          <div className="flex items-center gap-2">
            {[-2, -1, 0, 1, 2].map((offset) => (
              <button
                key={offset}
                type="button"
                onClick={() => setHijriAdjustment(offset)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                  hijriAdjustment === offset
                    ? 'bg-[#0E4D38] text-white'
                    : 'border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512]'
                }`}
              >
                {offset > 0 ? `+${offset}` : offset}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Prayer Times Today */}
      {todayTimings && (
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5">
          <h2 className="text-sm font-bold text-[#0E4D38] dark:text-[#E7CFA0] mb-3">
            مواقيت الصلاة اليوم في {selectedLocation.city}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { name: 'الفجر', val: todayTimings.Fajr },
              { name: 'الشروق', val: todayTimings.Sunrise },
              { name: 'الظهر', val: todayTimings.Dhuhr },
              { name: 'العصر', val: todayTimings.Asr },
              { name: 'المغرب', val: todayTimings.Maghrib },
              { name: 'العشاء', val: todayTimings.Isha },
            ].map((p) => (
              <div
                key={p.name}
                className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#EAE2D3] dark:border-[#243830] p-3 text-center"
              >
                <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">{p.name}</div>
                <div className="text-lg font-bold tabular-nums text-[#1C2420] dark:text-[#F4EFE6] mt-0.5">
                  {p.val}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Monthly Hijri Grid & Quick Ramadan Jump */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-[#0E4D38] dark:text-[#D4AF5F]" />
              <h2 className="font-amiri text-2xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
                {monthObj?.name} {hijriYear} هـ
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHijriMonth(9)}
                className="px-3 py-1.5 rounded-lg bg-[#B08D3B]/15 text-[#8A6D29] dark:text-[#E7CFA0] text-xs font-semibold hover:bg-[#B08D3B]/25 transition-colors"
              >
                تقويم رمضان
              </button>
              <button
                type="button"
                onClick={() => setHijriMonth(12)}
                className="px-3 py-1.5 rounded-lg border border-[#DFD6C5] dark:border-[#2A3F36] text-xs font-medium"
              >
                ذو الحجة
              </button>
              <button
                type="button"
                onClick={prevMonth}
                aria-label="الشهر الهجري السابق"
                className="w-9 h-9 rounded-lg border border-[#DFD6C5] dark:border-[#2A3F36] flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="الشهر الهجري التالي"
                className="w-9 h-9 rounded-lg border border-[#DFD6C5] dark:border-[#2A3F36] flex items-center justify-center"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {loadingCal ? (
            <div className="py-12 text-center text-sm text-[#6B7670]">
              جاري تحديث جدول الشهر الهجري...
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {days.map((d) => {
                const isToday =
                  d.hijriDay === todayHijri.day &&
                  d.hijriMonth === todayHijri.month &&
                  d.hijriYear === todayHijri.year;

                return (
                  <div
                    key={d.hijriDay}
                    className={`rounded-xl border p-3 flex flex-col justify-between min-h-[88px] ${
                      isToday
                        ? 'border-[#0E4D38] bg-[#0E4D38] text-white'
                        : d.occasion
                        ? 'border-[#B08D3B]/50 bg-[#FAF5E8] dark:bg-[#1D2B24]'
                        : 'border-[#EAE2D3] dark:border-[#243830] bg-[#FAF7F0] dark:bg-[#17251F]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold tabular-nums">{d.hijriDay}</span>
                      <span
                        className={`text-[11px] ${
                          isToday ? 'text-white/85' : 'text-[#6B7670] dark:text-[#AAB6B0]'
                        }`}
                      >
                        {d.weekdayAr}
                      </span>
                    </div>
                    {d.occasion && (
                      <div
                        className={`text-[11px] font-semibold leading-snug mt-1 ${
                          isToday ? 'text-[#E7CFA0]' : 'text-[#8A6D29] dark:text-[#D4AF5F]'
                        }`}
                      >
                        {d.occasion}
                      </div>
                    )}
                    <div
                      className={`text-[11px] tabular-nums mt-1 ${
                        isToday ? 'text-white/80' : 'text-[#6B7670] dark:text-[#98A69F]'
                      }`}
                    >
                      {d.gregorianDate}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Major Islamic Occasions & Historical Dates */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 space-y-4">
          <h3 className="text-base font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>المناسبات والأحداث الإسلامية</span>
          </h3>

          <div className="space-y-3 max-h-[540px] overflow-y-auto pl-1">
            {ISLAMIC_OCCASIONS.map((occ) => {
              const mName = HIJRI_MONTHS.find((m) => m.num === occ.month)?.name;
              return (
                <button
                  key={`${occ.month}-${occ.day}`}
                  type="button"
                  onClick={() => setHijriMonth(occ.month)}
                  className="w-full text-right rounded-xl border border-[#EFE9DC] dark:border-[#243830] bg-[#FAF7F0] dark:bg-[#182721] p-3.5 hover:border-[#0E4D38]/40 transition-colors"
                >
                  <div className="text-xs font-semibold text-[#8A6D29] dark:text-[#D4AF5F] tabular-nums">
                    {occ.day} {mName}
                  </div>
                  <div className="text-sm font-bold text-[#1C2420] dark:text-[#F4EFE6] mt-0.5">
                    {occ.title}
                  </div>
                  <p className="text-xs text-[#57655E] dark:text-[#B4C0BA] mt-1 leading-relaxed">
                    {occ.note}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
