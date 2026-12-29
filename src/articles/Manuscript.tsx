import React, { useLayoutEffect, useRef, useMemo } from 'react';
import {
  Bold,
  ChartNoAxesCombined,
  Clock3,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pencil,
  Quote,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { type Draft } from '../lib/articleStudio';
import { articleBlocks, spliceProse } from '../lib/articleCharts';
import { faNum } from '../lib/articles';
import { ChartView, type Insert } from './InsertTools';
import { Button } from '../ui';

export type Range = { start: number; end: number };
export function Manuscript({
  draft: d,
  locked,
  update,
  request,
  wc,
  selection,
  assist,
  notice,
}: {
  draft: Draft;
  locked: boolean;
  update: (patch: Partial<Draft>) => void;
  request: (value: Insert) => void;
  wc: number;
  selection: React.MutableRefObject<Range | null>;
  assist: () => void;
  notice: (message: string) => void;
}) {
  const blocks = useMemo(() => articleBlocks(d.body), [d.body]);
  const paper = useRef<HTMLDivElement>(null);
  function resize() {
    const fields = paper.current?.querySelectorAll('textarea');
    if (!fields) return;
    fields.forEach((el) => {
      el.style.height = 'auto';
    });
    const heights = Array.from<HTMLTextAreaElement>(fields).map((el) => el.scrollHeight + 2);
    fields.forEach((el, i) => {
      el.style.height = heights[i] + 'px';
    });
  }
  useLayoutEffect(resize, [blocks, d.title, d.excerpt]);
  useLayoutEffect(() => {
    let width = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (width !== entry.contentRect.width) {
        width = entry.contentRect.width;
        resize();
      }
    });
    observer.observe(paper.current!);
    document.fonts.ready.then(resize);
    document.fonts.addEventListener('loadingdone', resize);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', resize);
    };
  }, []);
  const position = () => selection.current || { start: d.body.length, end: d.body.length };
  const media = (type: Insert['type']) => {
    const { start, end } = position();
    if (type === 'link') return request({ type, start, end, label: d.body.slice(start, end) });
    request({ type, start: end, end });
  };
  const format = (prefix: string, after = '', lines = false) => {
    const { start, end } = position();
    const text = d.body.slice(start, end);
    const breakLine = lines && start > 0 && d.body[start - 1] !== '\n' ? '\n' : '';
    const value = lines
      ? breakLine +
        (text || '')
          .split('\n')
          .map((line, i) => (prefix === '1. ' ? String(i + 1) + '. ' : prefix) + line)
          .join('\n')
      : prefix + (text || 'متن') + after;
    const { body, caret: positionAfter } = spliceProse(d.body, start, end, value);
    if (body.length > 100000) return notice('متن از حد مجاز طولانی‌تر می‌شود.');
    update({ body });
    const caret = positionAfter - after.length;
    selection.current = { start: caret, end: caret };
    requestAnimationFrame(() => {
      const el = Array.from<HTMLTextAreaElement>(paper.current?.querySelectorAll('[data-start]') || []).find(
        (x) => Number(x.dataset.start) <= caret && Number(x.dataset.start) + x.value.length >= caret,
      );
      if (el) {
        const index = caret - Number(el.dataset.start);
        el.focus();
        el.setSelectionRange(!text && !lines ? index - 3 : index, index);
      }
    });
  };
  const tools: [string, typeof Bold, () => void][] = [
    ['تیتر اصلی', Heading2, () => format('## ', '', true)],
    ['تیتر فرعی', Heading3, () => format('### ', '', true)],
    ['پررنگ', Bold, () => format('**', '**')],
    ['مورب', Italic, () => format('*', '*')],
    ['فهرست', List, () => format('- ', '', true)],
    ['فهرست شماره‌دار', ListOrdered, () => format('1. ', '', true)],
    ['نقل‌قول', Quote, () => format('> ', '', true)],
    ['پیوند', Link2, () => media('link')],
  ];
  return (
    <section ref={paper} className="studio-paper" aria-label="نگارش مقاله">
      <div className="studio-paper-top">
        <button
          className="studio-cover-btn"
          id="cover"
          onClick={() =>
            request({
              type: 'cover',
              start: 0,
              end: 0,
              image: d.cover_url ? { url: d.cover_url, alt: d.cover_alt } : undefined,
            })
          }
          disabled={locked}
        >
          <ImagePlus size={19} />
          {d.cover_url ? 'ویرایش تصویر و متن جایگزین' : 'افزودن تصویر جلد'}
        </button>
        {d.cover_url && (
          <button
            className="studio-tool"
            aria-label="حذف جلد"
            onClick={() => update({ cover_url: null, cover_alt: '' })}
            disabled={locked}
          >
            <Trash2 />
          </button>
        )}
        <span className="studio-hint ms-auto flex items-center gap-1">
          <Clock3 size={15} />
          {faNum(wc)} واژه · {faNum(Math.ceil(wc / 200))} دقیقه
        </span>
      </div>
      {d.cover_url && <img src={d.cover_url} alt={d.cover_alt} className="studio-cover" />}
      <div className="studio-title">
        <textarea
          id="headline"
          value={d.title}
          rows={1}
          placeholder="عنوان مقاله را بنویسید"
          aria-label="عنوان مقاله"
          maxLength={120}
          disabled={locked}
          onChange={(e) => update({ title: e.target.value.replace(/\n/g, ' ') })}
        />
        <textarea
          id="excerpt"
          value={d.excerpt}
          rows={2}
          placeholder="در دو جمله بگویید خواننده از این مقاله چه می‌آموزد…"
          aria-label="خلاصه مقاله"
          maxLength={320}
          disabled={locked}
          onChange={(e) => update({ excerpt: e.target.value })}
        />
        <small className="studio-hint">{faNum(d.excerpt.length)} از ۳۲۰ نویسه برای خلاصه</small>
      </div>
      <div role="group" aria-label="ابزار نگارش" className="studio-toolbar">
        {tools.map(([name, Icon, action]) => (
          <button
            type="button"
            className="studio-tool"
            key={name}
            onMouseDown={(e) => e.preventDefault()}
            aria-label={name}
            title={name}
            disabled={locked}
            onClick={action}
          >
            <Icon />
          </button>
        ))}
        <button className="studio-tool" disabled={locked} onClick={() => media('inline')}>
          <ImagePlus />
          تصویر
        </button>
        <button className="studio-tool" disabled={locked} onClick={() => media('chart')}>
          <ChartNoAxesCombined />
          نمودار
        </button>
        <button
          className="studio-tool ms-auto"
          disabled={locked}
          title="دستیار نگارش"
          aria-label="دستیار نگارش"
          onClick={assist}
        >
          <Sparkles />
        </button>
      </div>
      <div className="studio-body" id="manuscript">
        {blocks.map((b, i) => {
          if (b.type === 'text') {
            // Keep the newlines enclosing a figure outside the editable range. A select-all
            // or backspace in one text field must never turn adjacent media back into source.
            const before = i > 0,
              after = i < blocks.length - 1;
            const start = b.start + (before && b.raw.startsWith('\n') ? 1 : 0);
            const end = Math.max(start, b.end - (after && b.raw.endsWith('\n') ? 1 : 0));
            const track = (el: HTMLTextAreaElement) => {
              selection.current = { start: start + el.selectionStart, end: start + el.selectionEnd };
            };
            return (
              <textarea
                key={i}
                data-start={start}
                rows={1}
                disabled={locked}
                aria-label={i ? 'ادامه متن ' + faNum(i / 2 + 1) : 'متن مقاله'}
                placeholder={i ? 'ادامهٔ مقاله…' : 'از یک پرسش یا تجربهٔ آشنا شروع کنید…'}
                value={d.body.slice(start, end)}
                maxLength={100000 - d.body.length + end - start}
                onSelect={(e) => track(e.currentTarget)}
                onFocus={(e) => track(e.currentTarget)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && ['b', 'i'].includes(e.key.toLowerCase())) {
                    e.preventDefault();
                    const mark = e.key.toLowerCase() === 'b' ? '**' : '*';
                    format(mark, mark);
                  }
                }}
                onChange={(e) => {
                  track(e.currentTarget);
                  update({ body: spliceProse(d.body, start, end, e.target.value).body });
                }}
              />
            );
          }
          return (
            <div key={i} className="studio-media">
              {b.type === 'chart' ? (
                <ChartView chart={b.chart} />
              ) : (
                <img src={b.url} alt={b.alt} className="studio-photo" />
              )}
              {!locked && (
                <div className="flex items-center justify-end gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      request({
                        start: b.start,
                        end: b.end,
                        ...(b.type === 'chart' ? { type: 'chart', chart: b.chart } : { type: 'inline', image: b }),
                      })
                    }
                  >
                    <Pencil size={15} />
                    ویرایش
                  </Button>
                  <button
                    type="button"
                    className="studio-tool"
                    aria-label="حذف از متن"
                    onClick={() => {
                      selection.current = null;
                      update({ body: d.body.slice(0, b.start) + d.body.slice(b.end) });
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
