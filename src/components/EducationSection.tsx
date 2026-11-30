import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  Bookmark,
  BookOpen,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';
import { EDUCATION_LESSONS, EDUCATION_TRACKS } from '../data/education';
import { useApp } from '../contexts/AppContext';
import { EducationLesson } from '../types';

export const EducationSection: React.FC = () => {
  const {
    progressList,
    saveProgress,
    toggleBookmark,
    isBookmarked,
    customContent,
    showToast,
  } = useApp();

  const [selectedTrack, setSelectedTrack] = useState<string>('الكل');
  const [selectedLevel, setSelectedLevel] = useState<string>('الكل');
  const [activeLesson, setActiveLesson] = useState<EducationLesson | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const allLessons: EducationLesson[] = useMemo(() => {
    const adminLessons: EducationLesson[] = customContent
      .filter((c) => c.contentType === 'lesson')
      .map((c) => ({
        id: `custom-${c.id}`,
        track: (EDUCATION_TRACKS.includes(c.category as any)
          ? c.category
          : 'العقيدة الإسلامية') as EducationLesson['track'],
        level: 'مبتدئ',
        title: c.title,
        summary: c.body.slice(0, 140) + (c.body.length > 140 ? '...' : ''),
        sections: [{ heading: 'محتوى الدرس', content: c.body }],
        evidence: c.source
          ? [{ type: 'قرآن', text: c.source, source: 'مرجع مضاف من الإدارة العلمية' }]
          : [],
        quiz: [],
      }));
    return [...EDUCATION_LESSONS, ...adminLessons];
  }, [customContent]);

  const filtered = allLessons.filter((l) => {
    const matchTrack = selectedTrack === 'الكل' || l.track === selectedTrack;
    const matchLevel = selectedLevel === 'الكل' || l.level === selectedLevel;
    return matchTrack && matchLevel;
  });

  const isLessonCompleted = (lessonId: string) =>
    progressList.some((p) => p.itemType === 'lesson' && p.itemId === lessonId && p.completed);

  const completedCount = allLessons.filter((l) => isLessonCompleted(l.id)).length;

  const openLesson = (lesson: EducationLesson) => {
    setActiveLesson(lesson);
    setQuizAnswers({});
    setQuizSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteLesson = async (lesson: EducationLesson, scorePct = 100) => {
    await saveProgress({
      itemType: 'lesson',
      itemId: lesson.id,
      title: lesson.title,
      completed: true,
      score: scorePct,
    });
    showToast(`تم توثيق إتمام درس «${lesson.title}» بنجاح.`);
  };

  if (activeLesson) {
    const completed = isLessonCompleted(activeLesson.id);
    const saved = isBookmarked('lesson', activeLesson.id);

    const handleQuizSubmit = () => {
      setQuizSubmitted(true);
      if (activeLesson.quiz.length > 0) {
        const correct = activeLesson.quiz.filter(
          (q, idx) => quizAnswers[idx] === q.correctIndex
        ).length;
        const pct = Math.round((correct / activeLesson.quiz.length) * 100);
        handleCompleteLesson(activeLesson, pct);
      }
    };

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <button
          type="button"
          onClick={() => setActiveLesson(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E4D38] dark:text-[#E7CFA0] hover:underline"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى قائمة دروس تعلم دينك</span>
        </button>

        <article className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE9DC] dark:border-[#22332C] pb-5">
            <div className="space-y-2">
              <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F]">
                {activeLesson.track} · المستوى: {activeLesson.level}
              </div>
              <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
                {activeLesson.title}
              </h1>
              <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] leading-relaxed">
                {activeLesson.summary}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    type: 'lesson',
                    itemId: activeLesson.id,
                    title: activeLesson.title,
                    subtitle: activeLesson.summary,
                    reference: activeLesson.track,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium ${
                  saved
                    ? 'bg-[#B08D3B]/15 border-[#B08D3B]/40 text-[#8A6D29] dark:text-[#E7CFA0]'
                    : 'border-[#DFD6C5] dark:border-[#2A3F36]'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{saved ? 'محفوظ' : 'حفظ الدرس'}</span>
              </button>
            </div>
          </div>

          {/* Lesson Body */}
          <div className="space-y-6">
            {activeLesson.sections.map((sec, idx) => (
              <section key={idx} className="space-y-2">
                <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
                  {sec.heading}
                </h2>
                <p className="text-sm sm:text-base leading-loose text-[#2A352F] dark:text-[#DCE3DF] whitespace-pre-line">
                  {sec.content}
                </p>
              </section>
            ))}
          </div>

          {/* Quran & Hadith Evidence */}
          {activeLesson.evidence.length > 0 && (
            <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#E5DDD0] dark:border-[#243830] p-5 space-y-4">
              <h3 className="text-sm font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>الأدلة من القرآن الكريم والسنة النبوية</span>
              </h3>
              <div className="space-y-3">
                {activeLesson.evidence.map((ev, idx) => (
                  <div key={idx} className="pb-3 border-b border-[#EAE2D3] dark:border-[#243830] last:border-0 last:pb-0">
                    <p className="font-amiri text-lg sm:text-xl text-[#1C2420] dark:text-[#F4EFE6] leading-relaxed">
                      «{ev.text}»
                    </p>
                    <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F] mt-1">
                      {ev.type} · {ev.source}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Knowledge Assessment Quiz */}
          {activeLesson.quiz.length > 0 ? (
            <div className="rounded-xl border border-[#DFD6C5] dark:border-[#263B32] p-5 space-y-5">
              <h3 className="text-base font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                <span>تقييم الفهم والاستيعاب</span>
              </h3>

              {activeLesson.quiz.map((q, qIdx) => (
                <div key={qIdx} className="space-y-2.5">
                  <p className="text-sm font-semibold text-[#1C2420] dark:text-[#F4EFE6]">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = quizAnswers[qIdx] === optIdx;
                      const isCorrect = optIdx === q.correctIndex;
                      let stateCls =
                        'border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512]';
                      if (quizSubmitted) {
                        if (isCorrect) {
                          stateCls = 'border-[#156B4E] bg-[#156B4E]/15 text-[#0E4D38] dark:text-[#6EE7B7] font-semibold';
                        } else if (picked && !isCorrect) {
                          stateCls = 'border-red-500 bg-red-500/10 text-red-700 dark:text-red-300';
                        }
                      } else if (picked) {
                        stateCls = 'border-[#0E4D38] bg-[#0E4D38]/10 font-semibold';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                          }
                          className={`text-right px-4 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${stateCls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-xs text-[#4A5851] dark:text-[#C5D0CA] pt-1">
                      التوضيح: {q.explanation}
                    </p>
                  )}
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleQuizSubmit}
                    className="px-5 py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-sm font-medium transition-colors"
                  >
                    تصحيح الإجابات وإتمام الدرس
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E4D38] dark:text-[#6EE7B7]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>تم تسجيل إتمام الدرس في سجلك التعليمي</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleCompleteLesson(activeLesson, 100)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-sm font-medium transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{completed ? 'الدرس مكتمل' : 'تحديد الدرس كمكتمل'}</span>
              </button>
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <div>
          <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            تعلم دينك
          </h1>
          <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
            منهج تعليمي متدرج في العقيدة الإسلامية والفقه والسيرة النبوية والأخلاق والآداب
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0E4D38] dark:text-[#E7CFA0] tabular-nums">
          <GraduationCap className="w-4 h-4" />
          <span>
            الدروس المكتملة: {completedCount} من {allLessons.length}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {['الكل', ...EDUCATION_TRACKS].map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => setSelectedTrack(track)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                selectedTrack === track
                  ? 'bg-[#0E4D38] text-white'
                  : 'bg-white dark:bg-[#131F1A] border border-[#E5DDD0] dark:border-[#243830] text-[#37463F] dark:text-[#D5DDD8]'
              }`}
            >
              {track}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {['الكل', 'مبتدئ', 'متوسط', 'متقدم'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedLevel(lvl)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedLevel === lvl
                  ? 'bg-[#B08D3B] text-white'
                  : 'border border-[#DFD6C5] dark:border-[#2A3F36] text-[#57655E] dark:text-[#B4C0BA]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Lessons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((lesson) => {
          const done = isLessonCompleted(lesson.id);
          return (
            <article
              key={lesson.id}
              className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8A6D29] dark:text-[#D4AF5F]">
                    {lesson.track} · {lesson.level}
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-[#0E4D38] dark:text-[#6EE7B7] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>مكتمل</span>
                    </span>
                  )}
                </div>
                <h2 className="font-amiri text-xl font-bold text-[#1C2420] dark:text-[#F4EFE6]">
                  {lesson.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#57655E] dark:text-[#B4C0BA] leading-relaxed">
                  {lesson.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => openLesson(lesson)}
                className="w-full py-2.5 rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#DFD6C5] dark:border-[#2A3F36] hover:border-[#0E4D38] text-xs sm:text-sm font-semibold text-[#0E4D38] dark:text-[#E7CFA0] transition-colors"
              >
                دراسة الدرس والتقييم
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};
