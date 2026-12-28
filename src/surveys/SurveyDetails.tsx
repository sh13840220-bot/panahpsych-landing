import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, Download, Share2, ShieldCheck } from 'lucide-react';
import { base, demo, exportAnswers, fa, formatError, login, pay, rpc, scale, Survey } from './model';

function Results({ s }: { s: Survey }) {
  const [rows, setRows] = useState<string[][]>();
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const url = window.location.origin + base + '/' + s.id;
  useEffect(() => {
    if (!s.received) return;
    let active = true;
    async function readResults() {
      const all: string[][] = [];
      while (active && all.length < s.received) {
        const page = await rpc<string[][]>('survey_results', { sid: s.id, after_position: all.length });
        if (!page.length) throw Error('missing_results');
        all.push(...page.slice(0, s.received - all.length));
      }
      if (active) setRows(all);
    }
    readResults().catch((e) => {
      if (active) setError(formatError(e));
    });
    return () => {
      active = false;
    };
  }, [s.id, s.received]);
  async function share(native = false) {
    try {
      if (native) await navigator.share({ title: s.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch (e) {
      if (e.name !== 'AbortError') setError('لینک را از کادر بالا انتخاب و کپی کنید.');
    }
  }
  return (
    <>
      <div className="sv-price">
        <strong>{s.received === s.target ? 'ظرفیت تکمیل شد' : 'پرسشنامه منتشر شده است'}</strong>
        <label>
          لینک اشتراک‌گذاری
          <input readOnly dir="ltr" value={url} onFocus={(e) => e.target.select()} />
        </label>
        <div className="sv-actions">
          <button className="sv-btn solid" onClick={() => share()}>
            <Copy />
            {copied ? 'کپی شد' : 'کپی لینک'}
          </button>
          {typeof navigator.share === 'function' && (
            <button className="sv-btn" onClick={() => share(true)}>
              <Share2 />
              اشتراک‌گذاری
            </button>
          )}
        </div>
      </div>
      <div className="sv-row">
        <h2>
          پاسخ‌ها ({fa(s.received)} از {fa(s.target)})
        </h2>
        <button className="sv-btn" disabled={!rows?.length} onClick={() => exportAnswers(s, rows)}>
          <Download />
          دریافت CSV
        </button>
      </div>
      {!s.received && <p>هنوز پاسخی ثبت نشده است. لینک را با شرکت‌کنندگان به اشتراک بگذارید.</p>}
      {!!s.received && !rows && !error && <p role="status">در حال دریافت پاسخ‌ها…</p>}
      {error && <p role="alert">{error}</p>}
      {s.questions.map((q, i) => (
        <div className="sv-review" key={i}>
          <strong>
            {fa(i + 1)}. {q.text}
          </strong>
          {q.kind === 'text' ? (
            <details>
              <summary>پاسخ‌های تشریحی</summary>
              {rows?.map((row, j) => (
                <p key={j}>{row[i]}</p>
              ))}
            </details>
          ) : (
            (q.options || scale).map((o, j) => (
              <div className="sv-row" key={j}>
                <span>{o}</span>
                <b>
                  {fa(rows?.filter((row) => row[i] === (q.kind === 'scale' ? String(j + 1) : o)).length || 0)}{' '}
                  نفر
                </b>
              </div>
            ))
          )}
        </div>
      ))}
    </>
  );
}

export function SurveyDetails({
  s,
  member,
  onSubmitted,
}: {
  key?: string;
  s: Survey;
  member: boolean;
  onSubmitted?: () => void;
}) {
  const [answers, setAnswers] = useState<string[]>(Array(s.count).fill(''));
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [earned, setEarned] = useState(0);
  const payment = new URLSearchParams(location.search).get('payment');
  const done = answers.filter((a) => a.trim()).length;
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !consent || done !== s.count) return;
    setBusy(true);
    setError('');
    try {
      setEarned(await rpc<number>('survey_submit', { sid: s.id, responses: answers.map((a) => a.trim()) }));
      onSubmitted?.();
      window.scrollTo(0, 0);
    } catch (e) {
      setError(formatError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="sv-panel">
      <h1>{s.title}</h1>
      <p>{s.description}</p>
      {s.mine ? (
        s.published_at ? (
          <Results s={s} />
        ) : (
          <>
            <h2>{payment === 'cancelled' ? 'پرداخت لغو شد' : 'در انتظار تأیید پرداخت'}</h2>
            <p>
              این پرسشنامه هنوز منتشر نشده است. اگر مبلغ از حسابتان کسر شده، قبل از پرداخت مجدد وضعیت را با
              پشتیبانی بررسی کنید.
            </p>
            <p>
              {fa(s.count)} سؤال برای {fa(s.target)} نفر
            </p>
            {s.questions.map((q, i) => (
              <strong key={i}>
                {fa(i + 1)}. {q.text}
              </strong>
            ))}
            <button
              disabled={busy}
              className="sv-btn solid"
              onClick={async () => {
                setBusy(true);
                try {
                  await pay(s.id);
                } catch (e) {
                  setError(formatError(e));
                  setBusy(false);
                }
              }}
            >
              {demo ? 'پرداخت آزمایشی' : 'پرداخت'} {fa(s.fee)} تومان و انتشار
            </button>
          </>
        )
      ) : s.answered || earned ? (
        <>
          <h2 className="sv-link">
            <CheckCircle2 />
            {earned ? 'پاسخ شما ثبت شد' : 'شما در این پژوهش شرکت کرده‌اید'}
          </h2>
          <p>{fa(earned || s.reward)} پناه‌کوین به حساب باشگاه شما اضافه شده است.</p>
          <Link to={base + '/club'} className="sv-btn solid">
            مشاهدهٔ باشگاه کاربران
          </Link>
        </>
      ) : s.received >= s.target ? (
        <p>ظرفیت این پرسشنامه تکمیل شده است.</p>
      ) : (
        <>
          <div className="sv-row sv-price">
            <span>شرکت رایگان · {fa(s.count)} سؤال</span>
            <strong>{fa(s.reward)} پناه‌کوین</strong>
          </div>
          <p>
            <ShieldCheck size={19} style={{ display: 'inline' }} /> پژوهشگر پاسخ‌ها را بدون نام و شناسهٔ حساب
            می‌بیند. در پاسخ‌ها اطلاعات شناسایی ننویسید. شرکت در پژوهش اختیاری است.
          </p>
          {!member ? (
            <Link className="sv-btn solid" to={login(base + '/' + s.id)}>
              ورود و شرکت رایگان
            </Link>
          ) : (
            <form className="sv-editor" onSubmit={submit}>
              {s.questions.map((q, i) => {
                const update = (value: string) => setAnswers(answers.map((a, j) => (j === i ? value : a)));
                return (
                  <fieldset key={i}>
                    <legend>
                      {fa(i + 1)}. {q.text}
                    </legend>
                    {q.kind === 'text' ? (
                      <textarea
                        required
                        maxLength={2000}
                        aria-label={q.text}
                        value={answers[i]}
                        onChange={(e) => update(e.target.value)}
                      />
                    ) : (
                      (q.options || scale).map((option, j) => {
                        const value = q.kind === 'scale' ? String(j + 1) : option;
                        return (
                          <label className="sv-option" key={j}>
                            <input
                              type="radio"
                              name={'q' + i}
                              required
                              checked={answers[i] === value}
                              onChange={() => update(value)}
                            />
                            {option}
                          </label>
                        );
                      })
                    )}
                  </fieldset>
                );
              })}
              <label className="sv-option">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                با استفاده از پاسخ‌هایم در این پژوهش موافقم.
              </label>
              <div className="sv-row">
                <span>
                  {fa(done)} از {fa(s.count)} سؤال
                </span>
                <button
                  type="submit"
                  className="sv-btn solid"
                  disabled={busy || !consent || done !== s.count}
                >
                  {busy ? 'در حال ثبت…' : 'ثبت پاسخ‌ها'}
                </button>
              </div>
            </form>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
