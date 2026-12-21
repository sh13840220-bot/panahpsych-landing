import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { BadgeCheck, Eye, Heart, PenLine, Trash2 } from 'lucide-react';
import { Footer } from '../components/Footer';
import { applySeo } from '../components/RouteSeo';
import { useAuth } from '../context/AuthContext';
import { Alert, Badge, Button, Card, Container, EmptyState, Field, Input, Skeleton, StatusPill, Textarea } from '../ui';
import { errorText, faDate, faNum, rpc, STATUS_LABEL, uploadArticleImage } from '../lib/articles';

interface Me {
  author: { slug: string; display_name: string; bio: string; credentials: string; avatar_url: string | null; trusted: boolean; banned: boolean; verified: boolean };
  articles: { id: string; slug: string | null; title: string; status: string; is_live: boolean; ai_score: number | null; editor_note: string; word_count: number; views: number; likes: number; updated_at: string; published_at: string | null }[];
}

export function MyArticlesPage() {
  const { user, loading } = useAuth();
  const [me, setMe] = useState<Me | null>(null);
  const [form, setForm] = useState<Me['author'] | null>(null);
  const [msg, setMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => rpc<Me>('article_me').then((x) => { setMe(x); setForm(x.author); }).catch((e) => setMsg({ tone: 'error', text: errorText(e) }));
  useEffect(() => { applySeo({ title: 'مقالات من | پناه', description: 'مدیریت مقالات', canonicalPath: '/articles/mine', noindex: true }); }, []);
  useEffect(() => { if (user) load(); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <main className="flex-1 pt-[120px]"><Container><Skeleton className="h-96" /></Container></main>;
  if (!user) return <Navigate to="/auth-soon?redirect=%2Farticles%2Fmine" replace />;

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault(); if (!form) return;
    setBusy(true);
    try { await rpc('article_author_save', { p: form }); await load(); setMsg({ tone: 'success', text: 'پروفایل نویسندگی ذخیره شد.' }); }
    catch (err) { setMsg({ tone: 'error', text: errorText(err) }); }
    setBusy(false);
  };
  const avatar = async (file?: File) => {
    if (!file || !form) return;
    try { setForm({ ...form, avatar_url: await uploadArticleImage(file, user.id) }); } catch (e) { setMsg({ tone: 'error', text: errorText(e) }); }
  };
  const remove = async (id: string, live: boolean) => {
    if (!confirm(live ? 'این مقاله منتشر شده است و با حذف، از سایت برداشته می‌شود. ادامه می‌دهید؟' : 'پیش‌نویس حذف شود؟')) return;
    try { await rpc('article_delete', { p_id: id }); await load(); } catch (e) { setMsg({ tone: 'error', text: errorText(e) }); }
  };

  return (
    <>
      <main className="flex-1 pt-[120px] pb-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <h1 className="text-2xl sm:text-3xl font-black">مقالات من</h1>
            <Button as={Link} to="/articles/write"><PenLine className="w-4 h-4" aria-hidden="true" />مقاله جدید</Button>
          </div>
          {msg && <Alert tone={msg.tone} className="mb-5">{msg.text}</Alert>}
          {me?.author.banned && <Alert tone="error" className="mb-5">امکان انتشار برای حساب شما غیرفعال شده است.</Alert>}

          <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
            <section className="space-y-3" aria-label="فهرست مقالات">
              {!me ? <Skeleton className="h-64" /> : me.articles.length === 0 ? (
                <EmptyState title="هنوز مقاله‌ای ننوشته‌اید" description="دانش و تجربه خود را رایگان با هزاران مخاطب پناه به اشتراک بگذارید." action={<Button as={Link} to="/articles/write">شروع نوشتن</Button>} />
              ) : me.articles.map((a) => {
                const st = STATUS_LABEL[a.status] || STATUS_LABEL.draft;
                return (
                  <Card key={a.id} padding="md" className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone={st.tone}>{st.text}</StatusPill>
                      {a.is_live && a.status !== 'published' && <Badge tone="success">نسخه قبلی منتشر است</Badge>}
                      {a.ai_score !== null && <Badge>امتیاز هوشمند: {faNum(a.ai_score)}</Badge>}
                      <span className="ms-auto text-xs text-[var(--pnh-text-muted)]">{faDate(a.updated_at)}</span>
                    </div>
                    <h2 className="font-extrabold">{a.title || 'بدون عنوان'}</h2>
                    {a.editor_note && <p className="text-sm text-[var(--pnh-warning)] line-clamp-2">{a.editor_note}</p>}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--pnh-text-muted)]">
                      <span>{faNum(a.word_count)} کلمه</span>
                      {a.is_live && <><span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{faNum(a.views)}</span><span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />{faNum(a.likes)}</span></>}
                      <span className="ms-auto flex gap-2">
                        {a.is_live && a.slug && <Button as={Link} to={`/articles/${encodeURIComponent(a.slug)}`} size="sm" variant="ghost">مشاهده</Button>}
                        <Button as={Link} to={`/articles/write/${a.id}`} size="sm" variant="secondary">{['submitted', 'in_review'].includes(a.status) ? 'جزئیات' : 'ویرایش'}</Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(a.id, a.is_live)} aria-label="حذف"><Trash2 className="w-4 h-4" /></Button>
                      </span>
                    </div>
                  </Card>
                );
              })}
            </section>

            {form && (
              <Card as="section" padding="lg" aria-labelledby="profile-title">
                <form onSubmit={saveProfile} className="space-y-4">
                  <h2 id="profile-title" className="font-extrabold flex items-center gap-2">پروفایل نویسندگی {me?.author.verified && <Badge tone="success"><BadgeCheck className="w-3.5 h-3.5" />متخصص تأییدشده</Badge>}</h2>
                  <p className="text-xs text-[var(--pnh-text-muted)]">این اطلاعات کنار مقالات و نظرات شما به‌صورت عمومی نمایش داده می‌شود.</p>
                  <div className="flex items-center gap-3">
                    {form.avatar_url && <img src={form.avatar_url} alt="" className="w-16 h-16 rounded-full object-cover" />}
                    <label className="text-sm underline cursor-pointer">تصویر پروفایل<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => avatar(e.target.files?.[0])} /></label>
                  </div>
                  <Field label="نام نمایشی" required><Input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} maxLength={80} required minLength={2} /></Field>
                  <Field label="مدرک و تخصص" hint="مثلاً: کارشناس ارشد روانشناسی بالینی"><Input value={form.credentials} onChange={(e) => setForm({ ...form, credentials: e.target.value })} maxLength={160} /></Field>
                  <Field label="درباره من" hint={`${form.bio.length}/600`}><Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} maxLength={600} rows={4} /></Field>
                  <div className="flex items-center gap-3">
                    <Button type="submit" disabled={busy}>{busy ? 'در حال ذخیره…' : 'ذخیره پروفایل'}</Button>
                    {me?.articles.some((a) => a.is_live) && <Link to={`/articles/author/${encodeURIComponent(me.author.slug)}`} className="text-sm underline">صفحه عمومی من</Link>}
                  </div>
                </form>
              </Card>
            )}
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
