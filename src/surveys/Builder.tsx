import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { base, demo, Draft, fa, formatError, invalidateSurveyHomeCache, pay, Question, Rates, rpc, scale, topics } from './model';

const stages = ['مشخصات پژوهش', 'طراحی سؤال‌ها', 'بازبینی و پرداخت'];
const emptyQuestion = (): Question => ({ kind: 'choice', text: '', options: ['', ''] });

export function Builder({ rates }: { rates: Rates }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Draft>({
    title: '',
    description: '',
    target: 100,
    category: 'other',
    questions: [emptyQuestion()],
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const { questions, target } = form;
  const price = target * questions.length * rates.unit_toman;
  const validPrice = Number.isInteger(target) && target >= 1 && target <= 10000 && price <= 200000000;
  function change(values: Partial<Draft>) {
    setError('');
    setForm({ ...form, ...values });
  }
  function update(i: number, values: Partial<Question>) {
    change({ questions: questions.map((q, j) => (i === j ? { ...q, ...values } : q)) });
  }
  function move(i: number, delta: number) {
    const next = [...questions];
    [next[i], next[i + delta]] = [next[i + delta], next[i]];
    change({ questions: next });
  }
  function go(to: number) {
    setStep(to);
    setError('');
    window.scrollTo(0, 0);
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !validPrice) return;
    if (form.title.trim().length < 3) return setError('عنوان باید دست‌کم سه حرف داشته باشد.');
    if (step === 0) return go(1);
    const invalid = questions.findIndex(
      (q) =>
        !q.text.trim() ||
        q.options?.some((o) => !o.trim()) ||
        (q.options && new Set(q.options.map((o) => o.trim())).size !== q.options.length),
    );
    if (invalid >= 0)
      return setError(
        'متن و گزینه‌های سؤال ' + fa(invalid + 1) + ' را بررسی کنید. گزینه‌ها باید متفاوت باشند.',
      );
    if (step === 1) return go(2);
    setBusy(true);
    setError('');
    try {
      const sid =
        saved ||
        (await rpc<string>('survey_create', {
          payload: {
            ...form,
            questions: questions.map((q) => ({
              ...q,
              text: q.text.trim(),
              options: q.options?.map((o) => o.trim()),
            })),
          },
          quoted_fee: price,
        }));
      setSaved(sid);
      invalidateSurveyHomeCache();
      await pay(sid);
    } catch (e) {
      setError(formatError(e));
      setBusy(false);
    }
  }

  return (
    <form className="sv-panel sv-editor" onSubmit={submit}>
      <h1>ساخت پرسشنامه</h1>
      <ol className="sv-steps">
        {stages.map((title, i) => (
          <li key={title} aria-current={step === i ? 'step' : undefined}>
            <span>{step > i ? <Check size={16} /> : fa(i + 1)}</span>
            {title}
          </li>
        ))}
      </ol>
      {step === 0 && (
        <>
          <label>
            عنوان پرسشنامه
            <input
              required
              maxLength={120}
              minLength={3}
              value={form.title}
              placeholder="مثلاً تأثیر خواب بر تمرکز دانشجویان"
              onChange={(e) => change({ title: e.target.value })}
            />
          </label>
          <label>
            هدف پژوهش و شرایط شرکت
            <textarea
              maxLength={1000}
              rows={3}
              value={form.description}
              placeholder="چه کسانی می‌توانند شرکت کنند و پاسخ‌ها چطور استفاده می‌شوند؟"
              onChange={(e) => change({ description: e.target.value })}
            />
          </label>
          <div className="sv-fields">
            <label>
              موضوع
              <select
                value={form.category}
                onChange={(e) => change({ category: e.target.value as Draft['category'] })}
              >
                {Object.entries(topics).map(([v, t]) => (
                  <option key={v} value={v}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              تعداد پاسخ مورد نیاز
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={10000}
                required
                value={target || ''}
                onChange={(e) => change({ target: Number(e.target.value) })}
              />
            </label>
          </div>
          <p>
            هزینهٔ انتشار برای هر سؤال به ازای هر نفر {fa(rates.unit_toman)} تومان است. با رسیدن به تعداد
            تعیین‌شده، دریافت پاسخ متوقف می‌شود.
          </p>
        </>
      )}
      {step === 1 && (
        <>
          <p>همهٔ سؤال‌ها الزامی‌اند. نام، شماره تماس یا اطلاعات شناسایی شرکت‌کنندگان را نپرسید.</p>
          {questions.map((q, i) => (
            <fieldset key={i}>
              <div className="sv-row">
                <strong>سؤال {fa(i + 1)}</strong>
                <div className="sv-actions">
                  <button type="button" aria-label="انتقال به بالا" disabled={!i} onClick={() => move(i, -1)}>
                    <ChevronUp />
                  </button>
                  <button
                    type="button"
                    aria-label="انتقال به پایین"
                    disabled={i === questions.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ChevronDown />
                  </button>
                  <button
                    type="button"
                    aria-label="حذف سؤال"
                    disabled={questions.length === 1}
                    onClick={() => change({ questions: questions.filter((_, j) => i !== j) })}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <input
                aria-label={'متن سؤال ' + fa(i + 1)}
                required
                maxLength={500}
                placeholder="متن سؤال را بنویسید"
                value={q.text}
                onChange={(e) => update(i, { text: e.target.value })}
              />
              <select
                aria-label="نوع سؤال"
                value={q.kind}
                onChange={(e) =>
                  update(i, {
                    kind: e.target.value as Question['kind'],
                    options: e.target.value === 'choice' ? ['', ''] : undefined,
                  })
                }
              >
                <option value="choice">تک‌انتخابی</option>
                <option value="scale">طیف پنج‌درجه‌ای</option>
                <option value="text">پاسخ تشریحی</option>
              </select>
              {q.options?.map((option, j) => (
                <div className="sv-row" key={j}>
                  <input
                    required
                    maxLength={150}
                    placeholder={'گزینهٔ ' + fa(j + 1)}
                    aria-label={'گزینهٔ ' + fa(j + 1)}
                    value={option}
                    onChange={(e) =>
                      update(i, { options: q.options.map((o, k) => (k === j ? e.target.value : o)) })
                    }
                  />
                  <button
                    type="button"
                    aria-label="حذف گزینه"
                    disabled={q.options.length <= 2}
                    onClick={() => update(i, { options: q.options.filter((_, k) => k !== j) })}
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
              {q.options && q.options.length < 12 && (
                <button
                  className="sv-link"
                  type="button"
                  onClick={() => update(i, { options: [...q.options, ''] })}
                >
                  <Plus />
                  افزودن گزینه
                </button>
              )}
              {q.kind === 'scale' && <p>{scale.join(' · ')}</p>}
            </fieldset>
          ))}
          <button
            type="button"
            className="sv-btn"
            disabled={questions.length >= 100}
            onClick={() => change({ questions: [...questions, emptyQuestion()] })}
          >
            <Plus />
            افزودن سؤال
          </button>
        </>
      )}
      {step === 2 && (
        <>
          <h2>{form.title}</h2>
          <p>{form.description}</p>
          {questions.map((q, i) => (
            <div className="sv-review" key={i}>
              <strong>
                {fa(i + 1)}. {q.text}
              </strong>
              <p>{q.options?.join(' / ') || (q.kind === 'scale' ? scale.join(' / ') : 'پاسخ تشریحی')}</p>
            </div>
          ))}
          <p>
            پس از تأیید پرداخت، پرسشنامه منتشر می‌شود و لینک اشتراک‌گذاری را دریافت می‌کنید. بعد از انتشار
            امکان تغییر سؤال‌ها وجود ندارد.
          </p>
          <p>پاداش هر شرکت‌کننده {fa(questions.length * rates.coins_per_question)} پناه‌کوین است.</p>
        </>
      )}
      {step > 0 && (
        <div className="sv-row sv-price">
          <span>
            {fa(questions.length)} سؤال × {fa(target)} نفر × {fa(rates.unit_toman)} تومان
          </span>
          <strong>{fa(price)} تومان</strong>
        </div>
      )}
      {!validPrice && (
        <p role="alert">تعداد پاسخ باید بین ۱ تا ۱۰٬۰۰۰ و کل هزینه حداکثر ۲۰۰ میلیون تومان باشد.</p>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="sv-row">
        {saved ? (
          <Link to={base + '/mine'}>پرسشنامه‌های من</Link>
        ) : (
          <button type="button" disabled={busy || !step} className="sv-link" onClick={() => go(step - 1)}>
            <ArrowRight />
            قبلی
          </button>
        )}
        <button type="submit" className="sv-btn solid" disabled={busy || !validPrice}>
          {busy ? (
            'در حال اتصال…'
          ) : step === 2 ? (
            <>
              <CreditCard />
              {demo ? 'پرداخت آزمایشی و انتشار' : 'پرداخت و انتشار'}
            </>
          ) : (
            <>
              {stages[step + 1]}
              <ArrowLeft />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
