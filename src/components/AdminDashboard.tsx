import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Trash2,
  CheckCircle2,
  Users,
  Flag,
  BarChart3,
  FileText,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useApp } from '../contexts/AppContext';
import { ContentReport, CustomContent, UserProfile } from '../types';
import { PROPHETS_STORIES } from '../data/prophets';
import { EDUCATION_LESSONS } from '../data/education';
import { ISLAMIC_STORIES } from '../data/storiesAndLibrary';

export const AdminDashboard: React.FC = () => {
  const { user, isAdmin, showToast, setActiveSection } = useApp();

  const [tab, setTab] = useState<'content' | 'reports' | 'users' | 'analytics'>('content');
  const [allContent, setAllContent] = useState<CustomContent[]>([]);
  const [reports, setReports] = useState<ContentReport[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);

  // New Content Form
  const [contentType, setContentType] = useState<CustomContent['contentType']>('lesson');
  const [category, setCategory] = useState('العقيدة الإسلامية');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [source, setSource] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  // Admin subscriptions (strictly gated behind isAdmin)
  useEffect(() => {
    if (!user || !user.emailVerified || !isAdmin) return;

    const unsubContent = onSnapshot(
      collection(db, 'customContent'),
      (snap) => {
        setAllContent(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomContent, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'customContent')
    );

    const unsubReports = onSnapshot(
      collection(db, 'contentReports'),
      (snap) => {
        setReports(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContentReport, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'contentReports')
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setUsersList(snap.docs.map((d) => d.data() as UserProfile));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    return () => {
      unsubContent();
      unsubReports();
      unsubUsers();
    };
  }, [user, isAdmin]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-8 space-y-4">
          <ShieldCheck className="w-10 h-10 text-[#8A6D29] mx-auto" />
          <h1 className="font-amiri text-2xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            منطقة مخصصة لمشرفي الإدارة فقط
          </h1>
          <p className="text-sm text-[#57655E] dark:text-[#B4C0BA]">
            يلزم تسجيل الدخول بحساب إداري موثق للوصول إلى لوحة إدارة المحتوى والتقارير والمستخدمين.
          </p>
          <button
            type="button"
            onClick={() => setActiveSection('home')}
            className="px-5 py-2.5 rounded-xl bg-[#0E4D38] text-white text-sm font-medium"
          >
            العودة إلى الرئيسية
          </button>
        </div>
      </div>
    );
  }

  const handleCreateContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      showToast('يرجى إدخال العنوان والمحتوى.');
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        contentType,
        category: category.trim().slice(0, 120) || 'عام',
        title: title.trim().slice(0, 250),
        body: body.trim().slice(0, 15000),
        published,
        authorUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (source.trim()) payload.source = source.trim().slice(0, 400);
      if (mediaUrl.trim()) payload.mediaUrl = mediaUrl.trim().slice(0, 600);

      await addDoc(collection(db, 'customContent'), payload);
      setTitle('');
      setBody('');
      setSource('');
      setMediaUrl('');
      showToast('تم حفظ ونشر المادة العلمية بنجاح.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'customContent');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: CustomContent) => {
    const path = `customContent/${item.id}`;
    try {
      await updateDoc(doc(db, 'customContent', item.id), {
        published: !item.published,
        updatedAt: serverTimestamp(),
      });
      showToast(item.published ? 'تم تحويل المادة إلى مسودة.' : 'تم نشر المادة للزوار.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const deleteContent = async (id: string) => {
    const path = `customContent/${id}`;
    try {
      await deleteDoc(doc(db, 'customContent', id));
      showToast('تم حذف المادة بنجاح.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const updateReportStatus = async (
    report: ContentReport,
    status: ContentReport['status']
  ) => {
    const path = `contentReports/${report.id}`;
    try {
      await updateDoc(doc(db, 'contentReports', report.id), {
        status,
        adminNote: status === 'resolved' ? 'تمت المراجعة والمعالجة من الإدارة العلمية.' : 'قيد المراجعة.',
        updatedAt: serverTimestamp(),
      });
      showToast('تم تحديث حالة البلاغ.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const toggleUserAdminRole = async (targetUser: UserProfile) => {
    if (targetUser.uid === user.uid) {
      showToast('لا يمكنك إزالة صلاحية الإدارة عن حسابك الحالي.');
      return;
    }
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    try {
      await updateDoc(doc(db, 'users', targetUser.uid), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      if (nextRole === 'admin') {
        await setDoc(doc(db, 'admins', targetUser.uid), {
          uid: targetUser.uid,
          email: targetUser.email || '',
          grantedBy: user.uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await deleteDoc(doc(db, 'admins', targetUser.uid));
      }
      showToast(`تم تحديث صلاحية المستخدم إلى: ${nextRole === 'admin' ? 'مشرف' : 'عضو'}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${targetUser.uid}`);
    }
  };

  const pendingReports = reports.filter((r) => r.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <div>
          <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            لوحة تحكم الإدارة العلمية
          </h1>
          <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
            إدارة الدروس والقصص ومصادر التلاوة والفيديوهات التربوية وبلاغات التدقيق والمستخدمين
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'content', label: 'إدارة المحتوى والوسائط', icon: FileText },
          { id: 'reports', label: `مراجعة البلاغات (${pendingReports})`, icon: Flag },
          { id: 'users', label: `إدارة الحسابات (${usersList.length})`, icon: Users },
          { id: 'analytics', label: 'إحصاءات المنصة', icon: BarChart3 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                tab === t.id
                  ? 'bg-[#0E4D38] text-white'
                  : 'bg-white dark:bg-[#131F1A] border border-[#E5DDD0] dark:border-[#243830]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Content Management */}
      {tab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateContent}
            className="lg:col-span-5 rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-4"
          >
            <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
              <Plus className="w-5 h-5" />
              <span>إضافة محتوى أو مصدر جديد</span>
            </h2>

            <div>
              <label htmlFor="adm-type" className="block text-xs font-semibold mb-1">
                نوع المحتوى
              </label>
              <select
                id="adm-type"
                value={contentType}
                onChange={(e) => {
                  const val = e.target.value as CustomContent['contentType'];
                  setContentType(val);
                  if (val === 'prophet_video') setCategory('adam');
                  else if (val === 'lesson') setCategory('العقيدة الإسلامية');
                  else if (val === 'story') setCategory('قصص الصحابة');
                  else if (val === 'dua') setCategory('أدعية من السنة النبوية');
                  else if (val === 'dhikr') setCategory('أذكار متنوعة');
                  else if (val === 'book') setCategory('التفسير');
                }}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
              >
                <option value="lesson">درس تعليمي (تعلم دينك)</option>
                <option value="story">قصة إسلامية</option>
                <option value="prophet_video">فيديو تربوي موثق لقصة نبي</option>
                <option value="dua">دعاء مأثور</option>
                <option value="dhikr">ذكر يومي</option>
                <option value="reciter">مصدر قارئ للقرآن الكريم</option>
                <option value="book">مرجع في المكتبة الإسلامية</option>
              </select>
            </div>

            <div>
              <label htmlFor="adm-cat" className="block text-xs font-semibold mb-1">
                التصنيف / المعرّف (أو معرّف النبي مثل: آدم أو إبراهيم)
              </label>
              <input
                id="adm-cat"
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-title" className="block text-xs font-semibold mb-1">
                العنوان
              </label>
              <input
                id="adm-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="عنوان الدرس أو القصة أو اسم القارئ..."
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-body" className="block text-xs font-semibold mb-1">
                النص والمحتوى
              </label>
              <textarea
                id="adm-body"
                rows={4}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="اكتب المحتوى العلمي الموثق..."
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-source" className="block text-xs font-semibold mb-1">
                المصدر والمرجع الشرعي (اختياري)
              </label>
              <input
                id="adm-source"
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="مثال: صحيح البخاري / تفسير ابن كثير"
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-media" className="block text-xs font-semibold mb-1">
                رابط الوسائط أو معرّف التلاوة (اختياري)
              </label>
              <input
                id="adm-media"
                type="text"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="رابط آمن للملف المرئي أو معرّف القارئ"
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="accent-[#0E4D38]"
              />
              <span>نشر مباشر على الموقع</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ المادة العلمية'}
            </button>
          </form>

          {/* Published & Draft Items */}
          <div className="lg:col-span-7 rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-4">
            <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              المواد المضافة عبر الإدارة ({allContent.length})
            </h2>

            {allContent.length === 0 ? (
              <p className="text-sm text-[#6B7670] dark:text-[#AAB6B0]">
                لم تُضف مواد مخصصة بعد. يمكنك إضافة دروس، قصص، أو روابط فيديو موثقة من النموذج المجاور.
              </p>
            ) : (
              <div className="space-y-3">
                {allContent.map((item) => {
                  const typeLabels: Record<CustomContent['contentType'], string> = {
                    lesson: 'درس تعليمي',
                    story: 'قصة إسلامية',
                    prophet_video: 'فيديو قصص الأنبياء',
                    dua: 'دعاء مأثور',
                    dhikr: 'ذكر يومي',
                    reciter: 'مصدر تلاوة',
                    book: 'مرجع مكتبي',
                  };
                  return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#EAE2D3] dark:border-[#243830] bg-[#FAF7F0] dark:bg-[#182721] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F]">
                        {typeLabels[item.contentType] || item.contentType} · {item.category} ·{' '}
                        <span className={item.published ? 'text-[#0E4D38] dark:text-[#6EE7B7]' : 'text-[#6B7670]'}>
                          {item.published ? 'منشور' : 'مسودة'}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-[#1C2420] dark:text-[#F4EFE6]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#57655E] dark:text-[#B4C0BA] line-clamp-1">
                        {item.body}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => togglePublish(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DFD6C5] dark:border-[#2A3F36] text-xs font-medium"
                      >
                        {item.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{item.published ? 'إلغاء النشر' : 'نشر'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteContent(item.id)}
                        aria-label="حذف"
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Content Reports */}
      {tab === 'reports' && (
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 space-y-4">
          <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
            بلاغات المراجعة والتدقيق العلمي ({reports.length})
          </h2>
          {reports.length === 0 ? (
            <p className="text-sm text-[#6B7670]">لا توجد بلاغات مسجلة حاليًا.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-xl border border-[#EAE2D3] dark:border-[#243830] bg-[#FAF7F0] dark:bg-[#182721] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-xs text-[#8A6D29] dark:text-[#D4AF5F]">
                      {rep.section} · الحالة:{' '}
                      {rep.status === 'pending'
                        ? 'قيد الانتظار'
                        : rep.status === 'reviewed'
                        ? 'تحت المراجعة'
                        : 'تمت المعالجة'}
                    </div>
                    <h3 className="font-bold text-sm text-[#1C2420] dark:text-[#F4EFE6]">
                      {rep.itemTitle}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4A5851] dark:text-[#C5D0CA]">
                      {rep.details}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateReportStatus(rep, 'reviewed')}
                      className="px-3 py-1.5 rounded-lg border border-[#DFD6C5] dark:border-[#2A3F36] text-xs font-medium"
                    >
                      قيد المراجعة
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReportStatus(rep, 'resolved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0E4D38] text-white text-xs font-medium"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>اعتماد المعالجة</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: User Accounts Management */}
      {tab === 'users' && (
        <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] overflow-hidden">
          <div className="p-5 border-b border-[#EFE9DC] dark:border-[#22332C]">
            <h2 className="font-amiri text-xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
              إدارة حسابات المستخدمين والصلاحيات ({usersList.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-[#FAF7F0] dark:bg-[#182721] border-b border-[#E5DDD0] dark:border-[#243830]">
                <tr>
                  <th className="py-3 px-5 font-bold">الاسم</th>
                  <th className="py-3 px-5 font-bold">البريد الإلكتروني</th>
                  <th className="py-3 px-5 font-bold">المدينة</th>
                  <th className="py-3 px-5 font-bold">الدور</th>
                  <th className="py-3 px-5 font-bold">الإجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC] dark:divide-[#22332C]">
                {usersList.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-3 px-5 font-medium">{u.displayName}</td>
                    <td className="py-3 px-5 text-xs text-[#57655E] dark:text-[#B4C0BA]">
                      {u.email || '—'}
                    </td>
                    <td className="py-3 px-5 text-xs">{u.city || '—'}</td>
                    <td className="py-3 px-5 text-xs font-semibold">
                      {u.role === 'admin' ? 'مشرف إدارة' : 'عضو'}
                    </td>
                    <td className="py-3 px-5">
                      <button
                        type="button"
                        onClick={() => toggleUserAdminRole(u)}
                        className="px-3 py-1.5 rounded-lg border border-[#DFD6C5] dark:border-[#2A3F36] text-xs font-medium hover:bg-[#FAF7F0] dark:hover:bg-[#1A2B24]"
                      >
                        {u.role === 'admin' ? 'تحويل لعضو' : 'ترقية لمشرف'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Platform Analytics */}
      {tab === 'analytics' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5">
            <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">حسابات المستخدمين المسجلة</div>
            <div className="text-3xl font-bold tabular-nums text-[#0E4D38] dark:text-[#E7CFA0] mt-2">
              {usersList.length}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5">
            <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">قصص الأنبياء والقصص الإسلامية</div>
            <div className="text-3xl font-bold tabular-nums text-[#0E4D38] dark:text-[#E7CFA0] mt-2">
              {PROPHETS_STORIES.length + ISLAMIC_STORIES.length}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5">
            <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">الدروس المنهجية المعتمدة</div>
            <div className="text-3xl font-bold tabular-nums text-[#0E4D38] dark:text-[#E7CFA0] mt-2">
              {EDUCATION_LESSONS.length + allContent.filter((c) => c.contentType === 'lesson' && c.published).length}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5">
            <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">بلاغات التدقيق المفتوحة</div>
            <div className="text-3xl font-bold tabular-nums text-[#8A6D29] dark:text-[#E7CFA0] mt-2">
              {pendingReports}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
