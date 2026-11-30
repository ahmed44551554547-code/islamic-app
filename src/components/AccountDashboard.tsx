import React, { useState } from 'react';
import {
  User as UserIcon,
  Bookmark,
  CheckCircle2,
  LogOut,
  Trash2,
  ShieldCheck,
  Settings,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { WORLD_LOCATIONS } from '../data/locations';

export const AccountDashboard: React.FC = () => {
  const {
    user,
    profile,
    isAdmin,
    loginWithGoogle,
    logout,
    updatePreferences,
    bookmarks,
    toggleBookmark,
    progressList,
    selectedLocation,
    setSelectedLocation,
    hijriAdjustment,
    setHijriAdjustment,
    nightMode,
    setNightMode,
    setActiveSection,
    setSelectedProphetId,
    setSelectedStoryId,
    showToast,
  } = useApp();

  const [displayNameInput, setDisplayNameInput] = useState(profile?.displayName || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !displayNameInput.trim()) return;
    setSavingProfile(true);
    try {
      await updatePreferences({ displayName: displayNameInput.trim().slice(0, 120) });
      showToast('تم تحديث اسم العرض وتفضيلاتك بنجاح.');
    } finally {
      setSavingProfile(false);
    }
  };

  const completedLessons = progressList.filter((p) => p.itemType === 'lesson' && p.completed);
  const lastRead = progressList.find((p) => p.itemType === 'quran_last_read');
  const tasbihSessions = progressList.filter((p) => p.itemType === 'tasbih');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <div>
          <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            حسابي ولوحة المتابعة الشخصية
          </h1>
          <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
            حفظ الآيات المفضلة، والقصص والدروس، وسجل التقدم التعليمي وتفضيلاتك الإقليمية
          </p>
        </div>

        {user ? (
          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveSection('admin')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B08D3B] text-white text-xs font-semibold"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>لوحة الإدارة</span>
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] text-xs font-medium hover:bg-[#F2ECE1] dark:hover:bg-[#192822]"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={loginWithGoogle}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-sm font-medium transition-colors"
          >
            <UserIcon className="w-4 h-4" />
            <span>تسجيل الدخول بحساب جوجل</span>
          </button>
        )}
      </div>

      {/* Guest Notice or Signed-In Summary */}
      {!user ? (
        <div className="rounded-2xl border border-[#DFD6C5] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              تصفح كزائر · المزامنة السحابية متاحة عند تسجيل الدخول
            </h2>
            <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] leading-relaxed">
              جميع خدمات الموسوعة ودروسها متاحة دون تسجيل، وتُحفظ اختياراتك حاليًا على جهازك. سجّل دخولك لحفظ مفضلتك وتقدمك عبر جميع أجهزتك.
            </p>
          </div>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="px-5 py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-sm font-medium whitespace-nowrap shrink-0"
          >
            إنشاء حساب أو دخول سريع
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0E4D38] text-white flex items-center justify-center font-amiri text-2xl font-bold shrink-0">
              {(profile?.displayName || user.displayName || 'م').charAt(0)}
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1C2420] dark:text-[#F4EFE6]">
                {profile?.displayName || user.displayName}
              </h2>
              <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">
                {user.email} · {isAdmin ? 'صلاحية: مشرف إدارة' : 'صلاحية: عضو مسجّل'}
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveName} className="flex items-center gap-2">
            <input
              type="text"
              value={displayNameInput}
              onChange={(e) => setDisplayNameInput(e.target.value)}
              placeholder={profile?.displayName || 'تحديث الاسم...'}
              className="px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={savingProfile}
              className="px-4 py-2 rounded-xl bg-[#0E4D38] text-white text-xs font-medium"
            >
              {savingProfile ? 'حفظ...' : 'تحديث الاسم'}
            </button>
          </form>
        </div>
      )}

      {/* Quick Progress Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5">
          <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">العناصر المحفوظة</div>
          <div className="text-3xl font-bold tabular-nums text-[#0E4D38] dark:text-[#E7CFA0] mt-1">
            {bookmarks.length}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5">
          <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">الدروس المكتملة</div>
          <div className="text-3xl font-bold tabular-nums text-[#0E4D38] dark:text-[#E7CFA0] mt-1">
            {completedLessons.length}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5">
          <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">جلسات السبحة</div>
          <div className="text-3xl font-bold tabular-nums text-[#0E4D38] dark:text-[#E7CFA0] mt-1">
            {tasbihSessions.length}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5">
          <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">آخر قراءة قرآنية</div>
          <div className="text-base font-bold text-[#1C2420] dark:text-[#F4EFE6] mt-2 truncate">
            {lastRead ? lastRead.title : 'لم تُحدد بعد'}
          </div>
        </div>
      </div>

      {/* Preferences & Saved Bookmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* User Regional & Reading Preferences */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-4">
          <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
            <Settings className="w-5 h-5" />
            <span>تفضيلات الموقع والقراءة</span>
          </h2>

          <div>
            <label htmlFor="pref-city" className="block text-xs font-semibold mb-1.5">
              المدينة المعتمدة للمواقيت والقبلة
            </label>
            <select
              id="pref-city"
              value={selectedLocation.id}
              onChange={(e) => {
                const found = WORLD_LOCATIONS.find((l) => l.id === e.target.value);
                if (found) setSelectedLocation(found);
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
            >
              {WORLD_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.city} — {loc.country}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="text-xs font-semibold mb-1.5">تعديل التقويم الهجري (بالأيام)</div>
            <div className="flex gap-2">
              {[-2, -1, 0, 1, 2].map((off) => (
                <button
                  key={off}
                  type="button"
                  onClick={() => setHijriAdjustment(off)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold tabular-nums ${
                    hijriAdjustment === off
                      ? 'bg-[#0E4D38] text-white'
                      : 'border border-[#DFD6C5] dark:border-[#2A3F36]'
                  }`}
                >
                  {off > 0 ? `+${off}` : off}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#EFE9DC] dark:border-[#22332C]">
            <span className="text-sm font-medium">وضع القراءة الليلية</span>
            <button
              type="button"
              onClick={() => setNightMode(!nightMode)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold ${
                nightMode
                  ? 'bg-[#0E4D38] text-white'
                  : 'border border-[#DFD6C5] dark:border-[#2A3F36]'
              }`}
            >
              {nightMode ? 'مفعّل' : 'غير مفعّل'}
            </button>
          </div>
        </div>

        {/* Saved Bookmarks & Progress List */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-4">
            <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
              <Bookmark className="w-5 h-5" />
              <span>المفضلة والعلامات المرجعية</span>
            </h2>

            {bookmarks.length === 0 ? (
              <p className="text-sm text-[#6B7670] dark:text-[#AAB6B0]">
                لم تحفظ أي آيات أو قصص أو أدعية بعد. يمكنك الحفظ من أي قسم في الموسوعة.
              </p>
            ) : (
              <div className="space-y-3">
                {bookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#EAE2D3] dark:border-[#243830] p-4 flex items-start justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (bm.type === 'quran') setActiveSection('quran');
                        else if (bm.type === 'dua') setActiveSection('duas');
                        else if (bm.type === 'lesson') setActiveSection('education');
                        else if (bm.type === 'story') {
                          if (bm.itemId.startsWith('prophet-')) {
                            setSelectedProphetId(bm.itemId.replace('prophet-', ''));
                            setActiveSection('prophets');
                          } else {
                            setSelectedStoryId(bm.itemId);
                            setActiveSection('stories');
                          }
                        }
                      }}
                      className="text-right flex-1 space-y-1"
                    >
                      <div className="text-xs font-semibold text-[#8A6D29] dark:text-[#D4AF5F]">
                        {bm.title} {bm.reference ? `· ${bm.reference}` : ''}
                      </div>
                      {bm.subtitle && (
                        <p className="text-xs sm:text-sm text-[#1C2420] dark:text-[#EAE3D5] line-clamp-2">
                          {bm.subtitle}
                        </p>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        toggleBookmark({
                          type: bm.type,
                          itemId: bm.itemId,
                          title: bm.title,
                          subtitle: bm.subtitle,
                          reference: bm.reference,
                        })
                      }
                      aria-label="حذف من المفضلة"
                      className="p-2 rounded-lg text-[#6B7670] hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-4">
            <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              <span>سجل التعلّم والقراءة</span>
            </h2>

            {progressList.length === 0 ? (
              <p className="text-sm text-[#6B7670] dark:text-[#AAB6B0]">
                ابدأ بدراسة الدروس في قسم «تعلم دينك» أو حفظ موضع قراءة القرآن ليظهر تقدمك هنا.
              </p>
            ) : (
              <div className="space-y-2.5">
                {progressList.map((pr) => (
                  <div
                    key={pr.id}
                    className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#EAE2D3] dark:border-[#243830] text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0E4D38] dark:text-[#6EE7B7] shrink-0" />
                      <span className="font-medium text-[#1C2420] dark:text-[#F4EFE6]">
                        {pr.title}
                      </span>
                    </div>
                    <span className="text-xs text-[#6B7670] dark:text-[#AAB6B0] tabular-nums">
                      {typeof pr.score === 'number'
                        ? `النتيجة: ${pr.score}%`
                        : typeof pr.count === 'number'
                        ? `${pr.count} تسبيحة`
                        : 'مكتمل'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
