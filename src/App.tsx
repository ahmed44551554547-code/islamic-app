import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider, useApp } from './contexts/AppContext';
import { Navbar, ALL_NAV_SECTIONS } from './components/Navbar';
import { BrandLogo } from './components/BrandLogo';
import { HomePage } from './components/HomePage';
import { QuranSection } from './components/QuranSection';
import { AdhkarSection } from './components/AdhkarSection';
import { DuasSection } from './components/DuasSection';
import { TasbihSection } from './components/TasbihSection';
import { QiblaSection } from './components/QiblaSection';
import { HijriCalendarSection } from './components/HijriCalendarSection';
import { EducationSection } from './components/EducationSection';
import { PrayerSection, WuduSection } from './components/WuduPrayerSection';
import { ProphetsSection } from './components/ProphetsSection';
import { LibrarySection, StoriesSection } from './components/StoriesLibrarySection';
import { AccountDashboard } from './components/AccountDashboard';
import { AdminDashboard } from './components/AdminDashboard';

const MainShell: React.FC = () => {
  const { activeSection, setActiveSection, toastMessage } = useApp();

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return <HomePage />;
      case 'quran':
        return <QuranSection />;
      case 'adhkar':
        return <AdhkarSection />;
      case 'duas':
        return <DuasSection />;
      case 'tasbih':
        return <TasbihSection />;
      case 'qibla':
        return <QiblaSection />;
      case 'calendar':
        return <HijriCalendarSection />;
      case 'education':
        return <EducationSection />;
      case 'wudu':
        return <WuduSection />;
      case 'prayer':
        return <PrayerSection />;
      case 'prophets':
        return <ProphetsSection />;
      case 'stories':
        return <StoriesSection />;
      case 'library':
        return <LibrarySection />;
      case 'account':
        return <AccountDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] dark:bg-[#0D1512] text-[#1C2420] dark:text-[#F4EFE6] islamic-lattice-bg">
      <Navbar />

      <main className="flex-1">{renderSection()}</main>

      {/* Clean Architectural Footer */}
      <footer className="border-t border-[#E4DDD0] dark:border-[#22332C] bg-white/80 dark:bg-[#111C17] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <BrandLogo />
            <p className="text-xs sm:text-sm text-[#57655E] dark:text-[#B4C0BA] leading-relaxed max-w-md">
              منصة تعليمية إسلامية موثوقة تهدف إلى تيسير تعلّم القرآن الكريم والسنة النبوية والعبادات اليومية وسير الأنبياء والصحابة بلغة عربية فصيحة واضحة.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ALL_NAV_SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className="text-right text-xs sm:text-sm text-[#4A5851] dark:text-[#C5D0CA] hover:text-[#0E4D38] dark:hover:text-[#E7CFA0] transition-colors py-1"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-[#EFE9DC] dark:border-[#1E2E27] py-4 px-4 sm:px-6 text-center text-xs text-[#6B7670] dark:text-[#98A69F]">
          جميع الحقوق محفوظة · الموسوعة الإسلامية الشاملة
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 max-w-sm rounded-xl bg-[#0E4D38] text-white px-4 py-3 text-xs sm:text-sm shadow-lg border border-[#B08D3B]/40"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
