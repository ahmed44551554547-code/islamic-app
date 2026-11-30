import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Flag,
  Library,
  Search,
  Send,
} from 'lucide-react';
import {
  ISLAMIC_STORIES,
  LIBRARY_BOOKS,
  STORY_CATEGORIES,
} from '../data/storiesAndLibrary';
import { useApp } from '../contexts/AppContext';
import { IslamicStory, LibraryBook } from '../types';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export const StoriesSection: React.FC = () => {
  const {
    selectedStoryId,
    setSelectedStoryId,
    toggleBookmark,
    isBookmarked,
    customContent,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState('');

  const allStories: IslamicStory[] = useMemo(() => {
    const adminStories: IslamicStory[] = customContent
      .filter((c) => c.contentType === 'story')
      .map((c) => ({
        id: `custom-${c.id}`,
        category: (STORY_CATEGORIES.includes(c.category as any)
          ? c.category
          : 'المواقف والعبر الإسلامية') as IslamicStory['category'],
        title: c.title,
        eraOrContext: 'إضافة محرّرة ومعتمدة',
        summary: c.body.slice(0, 150) + (c.body.length > 150 ? '...' : ''),
        body: c.body.split('\n').filter(Boolean),
        lessons: ['استخلاص العبرة والعمل الصالح وفق المصادر الموثوقة.'],
        source: c.source || 'مصادر التاريخ الإسلامي المعتمدة',
        authenticityNote: 'محتوى مضاف ومراجع من إدارة الموسوعة.',
      }));
    return [...ISLAMIC_STORIES, ...adminStories];
  }, [customContent]);

  const activeStory = allStories.find((s) => s.id === selectedStoryId) || null;

  const filtered = allStories.filter((s) => {
    const matchCat = selectedCategory === 'الكل' || s.category === selectedCategory;
    const q = searchQuery.trim();
    const matchQ = !q || s.title.includes(q) || s.summary.includes(q) || s.category.includes(q);
    return matchCat && matchQ;
  });

  if (activeStory) {
    const saved = isBookmarked('story', activeStory.id);
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <button
          type="button"
          onClick={() => setSelectedStoryId(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E4D38] dark:text-[#E7CFA0] hover:underline"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى القصص الإسلامية</span>
        </button>

        <article className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE9DC] dark:border-[#22332C] pb-5">
            <div className="space-y-2">
              <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F]">
                {activeStory.category} · {activeStory.eraOrContext}
              </div>
              <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
                {activeStory.title}
              </h1>
            </div>

            <button
              type="button"
              onClick={() =>
                toggleBookmark({
                  type: 'story',
                  itemId: activeStory.id,
                  title: activeStory.title,
                  subtitle: activeStory.summary,
                  reference: activeStory.source,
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
          </div>

          <div className="space-y-4">
            {activeStory.body.map((para, idx) => (
              <p
                key={idx}
                className="text-sm sm:text-base leading-loose text-[#2A352F] dark:text-[#DCE3DF]"
              >
                {para}
              </p>
            ))}
          </div>

          <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#EAE2D3] dark:border-[#243830] p-5 space-y-2">
            <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              العبر والدروس المستفادة
            </h2>
            <ul className="space-y-1.5 text-sm text-[#2A352F] dark:text-[#DCE3DF] list-disc pr-5">
              {activeStory.lessons.map((l, idx) => (
                <li key={idx}>{l}</li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-[#EFE9DC] dark:border-[#22332C] text-xs text-[#6B7670] dark:text-[#AAB6B0] space-y-1">
            <div>
              <strong>المصدر والمرجع:</strong> {activeStory.source}
            </div>
            <div>
              <strong>التوثيق العلمي:</strong> {activeStory.authenticityNote}
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
          القصص الإسلامية والتاريخية
        </h1>
        <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
          سير الصحابة والصحابيات والتابعين، وقصص القرآن الكريم، والأمم السابقة، والمواقف والمعجزات
        </p>
      </div>

      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#6B7670] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في القصص الإسلامية..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-white dark:bg-[#131F1A] text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['الكل', ...STORY_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#0E4D38] text-white'
                  : 'bg-white dark:bg-[#131F1A] border border-[#E5DDD0] dark:border-[#243830] text-[#37463F] dark:text-[#D5DDD8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <article
            key={s.id}
            className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F]">
                {s.category} · {s.eraOrContext}
              </div>
              <h2 className="font-amiri text-xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
                {s.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#57655E] dark:text-[#B4C0BA] leading-relaxed">
                {s.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedStoryId(s.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full py-2.5 rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#DFD6C5] dark:border-[#2A3F36] hover:border-[#0E4D38] text-xs sm:text-sm font-semibold text-[#0E4D38] dark:text-[#E7CFA0] transition-colors"
            >
              قراءة القصة كاملة
            </button>
          </article>
        ))}
      </div>
    </div>
  );
};

export const LibrarySection: React.FC = () => {
  const { user, customContent, showToast, loginWithGoogle } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState('');

  // Content Report Form State
  const [reportSection, setReportSection] = useState('القرآن الكريم والتفسير');
  const [reportTitle, setReportTitle] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  const allBooks: LibraryBook[] = useMemo(() => {
    const adminBooks: LibraryBook[] = customContent
      .filter((c) => c.contentType === 'book')
      .map((c) => ({
        id: `custom-${c.id}`,
        category: (c.category as LibraryBook['category']) || 'التفسير',
        title: c.title,
        author: c.source || 'مصدر معتمد',
        century: 'مضاف حديثًا',
        description: c.body,
        keyTopics: [c.category],
        reliabilityNote: 'مرجع مضاف عبر إدارة الموسوعة.',
      }));
    return [...LIBRARY_BOOKS, ...adminBooks];
  }, [customContent]);

  const categories = ['الكل', 'التفسير', 'الحديث الشريف', 'الفقه وأصوله', 'العقيدة', 'السيرة والتاريخ'];

  const filtered = allBooks.filter((b) => {
    const matchCat = selectedCategory === 'الكل' || b.category === selectedCategory;
    const q = searchQuery.trim();
    const matchQ =
      !q || b.title.includes(q) || b.author.includes(q) || b.description.includes(q);
    return matchCat && matchQ;
  });

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('يرجى تسجيل الدخول أولاً لإرسال بلاغ أو ملاحظة علمية.');
      return;
    }
    if (reportTitle.trim().length < 2 || reportDetails.trim().length < 5) {
      showToast('يرجى كتابة عنوان الموضوع وتفاصيل الملاحظة بشكل واضح.');
      return;
    }
    setSubmittingReport(true);
    const path = 'contentReports';
    try {
      await addDoc(collection(db, path), {
        userId: user.uid,
        section: reportSection,
        itemTitle: reportTitle.trim().slice(0, 200),
        details: reportDetails.trim().slice(0, 2000),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setReportTitle('');
      setReportDetails('');
      showToast('تم إرسال ملاحظتك إلى لجنة المراجعة العلمية في لوحة الإدارة.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setSubmittingReport(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
          المكتبة الإسلامية والمصادر المعتمدة
        </h1>
        <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
          التعريف بأمهات الكتب والمراجع الموثوقة في العلوم الشرعية والتاريخ الإسلامي
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#0E4D38] text-white'
                  : 'bg-white dark:bg-[#131F1A] border border-[#E5DDD0] dark:border-[#243830]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#6B7670] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم الكتاب أو المؤلف..."
            className="w-full pr-10 pl-4 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-white dark:bg-[#131F1A] text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((book) => (
          <article
            key={book.id}
            className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-3"
          >
            <div className="flex items-center justify-between text-xs text-[#8A6D29] dark:text-[#D4AF5F]">
              <span>{book.category} · {book.century}</span>
              <Library className="w-4 h-4 text-[#0E4D38] dark:text-[#D4AF5F]" />
            </div>
            <h2 className="font-amiri text-2xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
              {book.title}
            </h2>
            <div className="text-xs font-semibold text-[#0E4D38] dark:text-[#E7CFA0]">
              المؤلف: {book.author}
            </div>
            <p className="text-sm text-[#4A5851] dark:text-[#C5D0CA] leading-relaxed">
              {book.description}
            </p>
            <div className="pt-2 border-t border-[#EFE9DC] dark:border-[#22332C] text-xs text-[#57655E] dark:text-[#AAB6B0] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{book.reliabilityNote}</span>
            </div>
          </article>
        ))}
      </div>

      {/* Content Accuracy Report Form (Integrated with Admin Dashboard) */}
      <section className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2">
          <Flag className="w-5 h-5 text-[#0E4D38] dark:text-[#D4AF5F]" />
          <h2 className="font-amiri text-2xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            ملاحظات التدقيق العلمي والمراجعة
          </h2>
        </div>
        <p className="text-sm text-[#57655E] dark:text-[#B4C0BA]">
          لضمان أعلى درجات التوثيق الشرعي والتاريخي، يمكنك إرسال أي ملاحظة أو اقتراح مرجعي لمراجعته من فريق الإشراف العلمي.
        </p>

        {!user ? (
          <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#E5DDD0] dark:border-[#243830] p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-[#37463F] dark:text-[#D5DDD8]">
              يلزم تسجيل الدخول بحسابك لإرسال ملاحظات المراجعة ومتابعة حالتها.
            </span>
            <button
              type="button"
              onClick={loginWithGoogle}
              className="px-4 py-2 rounded-xl bg-[#0E4D38] text-white text-xs font-semibold"
            >
              تسجيل الدخول عبر جوجل
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitReport} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="report-sec" className="block text-xs font-semibold mb-1">
                القسم المعني
              </label>
              <select
                id="report-sec"
                value={reportSection}
                onChange={(e) => setReportSection(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
              >
                <option value="القرآن الكريم والتفسير">القرآن الكريم والتفسير</option>
                <option value="الأذكار والأدعية">الأذكار والأدعية</option>
                <option value="تعلم دينك والعبادات">تعلم دينك والعبادات</option>
                <option value="قصص الأنبياء والقصص الإسلامية">قصص الأنبياء والقصص الإسلامية</option>
                <option value="المكتبة الإسلامية">المكتبة الإسلامية</option>
              </select>
            </div>

            <div>
              <label htmlFor="report-title" className="block text-xs font-semibold mb-1">
                عنوان المادة أو الموضع
              </label>
              <input
                id="report-title"
                type="text"
                required
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                placeholder="مثال: تخريج حديث في قسم الأذكار"
                className="w-full px-3 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="report-details" className="block text-xs font-semibold mb-1">
                تفاصيل الملاحظة والمصدر المقترح
              </label>
              <textarea
                id="report-details"
                rows={3}
                required
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="اكتب الملاحظة العلمية أو التصويب مع ذكر المرجع..."
                className="w-full px-3 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
              />
            </div>

            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={submittingReport}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-sm font-medium disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{submittingReport ? 'جاري الإرسال...' : 'إرسال الملاحظة للمراجعة'}</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
