import React, { useState } from 'react';
import {
  Menu,
  X,
  ChevronDown,
  User as UserIcon,
  ShieldCheck,
  Sun,
  Moon,
  BookOpen,
  HeartHandshake,
  Compass,
  Calendar,
  GraduationCap,
  Droplets,
  Sparkles,
  ScrollText,
  Library,
  Home,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../contexts/AppContext';
import { SectionId } from '../types';

export const ALL_NAV_SECTIONS: { id: SectionId; label: string; group: 'worship' | 'learn' | 'heritage' }[] = [
  { id: 'home', label: 'الرئيسية', group: 'worship' },
  { id: 'quran', label: 'القرآن الكريم', group: 'worship' },
  { id: 'adhkar', label: 'الأذكار', group: 'worship' },
  { id: 'duas', label: 'الأدعية', group: 'worship' },
  { id: 'tasbih', label: 'السبحة الإلكترونية', group: 'worship' },
  { id: 'qibla', label: 'اتجاه القبلة', group: 'worship' },
  { id: 'calendar', label: 'التقويم الهجري', group: 'worship' },
  { id: 'education', label: 'تعلم دينك', group: 'learn' },
  { id: 'wudu', label: 'تعليم الوضوء', group: 'learn' },
  { id: 'prayer', label: 'تعليم الصلاة', group: 'learn' },
  { id: 'prophets', label: 'قصص الأنبياء والرسل', group: 'heritage' },
  { id: 'stories', label: 'القصص الإسلامية', group: 'heritage' },
  { id: 'library', label: 'المكتبة الإسلامية', group: 'heritage' },
];

export const getSectionIcon = (id: SectionId) => {
  switch (id) {
    case 'home':
      return Home;
    case 'quran':
      return BookOpen;
    case 'adhkar':
    case 'duas':
      return HeartHandshake;
    case 'tasbih':
      return Sparkles;
    case 'qibla':
      return Compass;
    case 'calendar':
      return Calendar;
    case 'education':
      return GraduationCap;
    case 'wudu':
    case 'prayer':
      return Droplets;
    case 'prophets':
    case 'stories':
      return ScrollText;
    case 'library':
      return Library;
    default:
      return BookOpen;
  }
};

export const Navbar: React.FC = () => {
  const {
    activeSection,
    setActiveSection,
    user,
    isAdmin,
    nightMode,
    setNightMode,
  } = useApp();

  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = (id: SectionId) => {
    setActiveSection(id);
    setMegaOpen(false);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E4DDD0] dark:border-[#22332C] bg-[#FAF7F0]/95 dark:bg-[#0D1512]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="text-right focus-visible:outline-2 focus-visible:outline-[#0E4D38] rounded-lg"
        >
          <BrandLogo />
        </button>

        {/* Zone 2: Concise Primary Navigation (4-5 links + sections menu) */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#37463F] dark:text-[#D5DDD8]">
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeSection === 'home'
                ? 'border-[#0E4D38] text-[#0E4D38] dark:border-[#D4AF5F] dark:text-[#E7CFA0] font-semibold'
                : 'border-transparent hover:text-[#0E4D38] dark:hover:text-[#E7CFA0]'
            }`}
          >
            الرئيسية
          </button>
          <button
            type="button"
            onClick={() => navigate('quran')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeSection === 'quran'
                ? 'border-[#0E4D38] text-[#0E4D38] dark:border-[#D4AF5F] dark:text-[#E7CFA0] font-semibold'
                : 'border-transparent hover:text-[#0E4D38] dark:hover:text-[#E7CFA0]'
            }`}
          >
            القرآن الكريم
          </button>
          <button
            type="button"
            onClick={() => navigate('education')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeSection === 'education'
                ? 'border-[#0E4D38] text-[#0E4D38] dark:border-[#D4AF5F] dark:text-[#E7CFA0] font-semibold'
                : 'border-transparent hover:text-[#0E4D38] dark:hover:text-[#E7CFA0]'
            }`}
          >
            تعلم دينك
          </button>
          <button
            type="button"
            onClick={() => navigate('prophets')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeSection === 'prophets'
                ? 'border-[#0E4D38] text-[#0E4D38] dark:border-[#D4AF5F] dark:text-[#E7CFA0] font-semibold'
                : 'border-transparent hover:text-[#0E4D38] dark:hover:text-[#E7CFA0]'
            }`}
          >
            قصص الأنبياء
          </button>

          {/* All 13 Sections Directory Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMegaOpen((o) => !o)}
              aria-expanded={megaOpen}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 text-[#37463F] dark:text-[#D5DDD8] hover:text-[#0E4D38] dark:hover:text-[#E7CFA0] transition-colors"
            >
              <span>أقسام الموسوعة</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${megaOpen ? 'rotate-180' : ''}`} />
            </button>

            {megaOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setMegaOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute left-0 mt-3 w-[640px] max-w-[92vw] z-40 rounded-2xl border border-[#DFD6C5] dark:border-[#243830] bg-white dark:bg-[#131F1A] shadow-xl p-6 grid grid-cols-3 gap-6">
                  <div>
                    <h3 className="text-xs font-semibold text-[#8A6D29] dark:text-[#D4AF5F] mb-3 pb-2 border-b border-[#EFE9DC] dark:border-[#22342D]">
                      العبادات والخدمات
                    </h3>
                    <ul className="space-y-2">
                      {ALL_NAV_SECTIONS.filter((s) => s.group === 'worship').map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => navigate(item.id)}
                            className={`w-full text-right text-sm py-1 px-2 rounded-lg transition-colors ${
                              activeSection === item.id
                                ? 'bg-[#0E4D38]/10 text-[#0E4D38] dark:bg-[#D4AF5F]/15 dark:text-[#E7CFA0] font-semibold'
                                : 'text-[#2D3B34] dark:text-[#D8E0DC] hover:bg-[#F5F0E6] dark:hover:bg-[#1A2B24]'
                            }`}
                          >
                            {item.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-[#8A6D29] dark:text-[#D4AF5F] mb-3 pb-2 border-b border-[#EFE9DC] dark:border-[#22342D]">
                      التعليم الشرعي والعملي
                    </h3>
                    <ul className="space-y-2">
                      {ALL_NAV_SECTIONS.filter((s) => s.group === 'learn').map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => navigate(item.id)}
                            className={`w-full text-right text-sm py-1 px-2 rounded-lg transition-colors ${
                              activeSection === item.id
                                ? 'bg-[#0E4D38]/10 text-[#0E4D38] dark:bg-[#D4AF5F]/15 dark:text-[#E7CFA0] font-semibold'
                                : 'text-[#2D3B34] dark:text-[#D8E0DC] hover:bg-[#F5F0E6] dark:hover:bg-[#1A2B24]'
                            }`}
                          >
                            {item.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-[#8A6D29] dark:text-[#D4AF5F] mb-3 pb-2 border-b border-[#EFE9DC] dark:border-[#22342D]">
                      القصص والمكتبة
                    </h3>
                    <ul className="space-y-2">
                      {ALL_NAV_SECTIONS.filter((s) => s.group === 'heritage').map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => navigate(item.id)}
                            className={`w-full text-right text-sm py-1 px-2 rounded-lg transition-colors ${
                              activeSection === item.id
                                ? 'bg-[#0E4D38]/10 text-[#0E4D38] dark:bg-[#D4AF5F]/15 dark:text-[#E7CFA0] font-semibold'
                                : 'text-[#2D3B34] dark:text-[#D8E0DC] hover:bg-[#F5F0E6] dark:hover:bg-[#1A2B24]'
                            }`}
                          >
                            {item.label}
                          </button>
                        </li>
                      ))}
                      {isAdmin && (
                        <li className="pt-2 border-t border-[#EFE9DC] dark:border-[#22342D]">
                          <button
                            type="button"
                            onClick={() => navigate('admin')}
                            className="w-full text-right text-sm py-1.5 px-2 rounded-lg text-[#0E4D38] dark:text-[#D4AF5F] font-semibold hover:bg-[#0E4D38]/10"
                          >
                            لوحة تحكم الإدارة
                          </button>
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </>
            )}
          </div>
        </nav>

        {/* Zone 3: Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setNightMode(!nightMode)}
            aria-label={nightMode ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
            title={nightMode ? 'الوضع النهاري' : 'الوضع الليلي'}
            className="w-10 h-10 rounded-xl border border-[#DFD6C5] dark:border-[#243830] flex items-center justify-center text-[#37463F] dark:text-[#E7CFA0] hover:bg-[#F2ECE1] dark:hover:bg-[#1A2B24] transition-colors"
          >
            {nightMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#B08D3B]/40 text-xs font-semibold text-[#8A6D29] dark:text-[#E7CFA0] hover:bg-[#B08D3B]/10 transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>الإدارة</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('account')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <UserIcon className="w-4 h-4" />
            <span>{user ? 'حسابي' : 'تسجيل الدخول'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="قائمة الأقسام"
            className="lg:hidden w-10 h-10 rounded-xl border border-[#DFD6C5] dark:border-[#243830] flex items-center justify-center text-[#1C2420] dark:text-[#F4EFE6]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E4DDD0] dark:border-[#22332C] bg-[#FAF7F0] dark:bg-[#0D1512] px-4 py-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ALL_NAV_SECTIONS.map((item) => {
              const Icon = getSectionIcon(item.id);
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium text-right transition-colors ${
                    active
                      ? 'bg-[#0E4D38] text-white'
                      : 'bg-white dark:bg-[#15221C] border border-[#E6DFD1] dark:border-[#243830] text-[#1C2420] dark:text-[#EAE3D5]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[#B08D3B]/15 border border-[#B08D3B]/40 text-[#8A6D29] dark:text-[#E7CFA0]"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>لوحة الإدارة</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
