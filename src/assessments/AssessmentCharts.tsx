import React from 'react';

/* ============================================================================
   PANAH Psychometric Visual Charts (Theme-Aware SVG, RTL-Friendly, Print-Safe)
   Zero heavy third-party charting dependencies; uses --pnh-* palette tokens.
   ============================================================================ */

export type ChartTone = 'success' | 'info' | 'warning' | 'error' | 'neutral';

const TONE_COLOR: Record<ChartTone, string> = {
  success: 'var(--pnh-success)',
  info: 'var(--pnh-info)',
  warning: 'var(--pnh-warning)',
  error: 'var(--pnh-error)',
  neutral: 'var(--pnh-primary)',
};

const TONE_BG: Record<ChartTone, string> = {
  success: 'var(--pnh-success-bg)',
  info: 'var(--pnh-info-bg)',
  warning: 'var(--pnh-warning-bg)',
  error: 'var(--pnh-error-bg)',
  neutral: 'var(--pnh-surface-muted)',
};

const TONE_BORDER: Record<ChartTone, string> = {
  success: 'var(--pnh-success-border)',
  info: 'var(--pnh-info-border)',
  warning: 'var(--pnh-warning-border)',
  error: 'var(--pnh-error-border)',
  neutral: 'var(--pnh-border)',
};

export interface SpectrumBand {
  from: number;
  to: number;
  label: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export interface NormativeSpectrumBarProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  bands: SpectrumBand[];
}

/**
 * Displays a client's exact score positioned along scientific normative/clinical bands.
 */
export const NormativeSpectrumBar: React.FC<NormativeSpectrumBarProps> = ({
  label,
  value,
  min,
  max,
  unit = '',
  bands,
}) => {
  const span = Math.max(0.0001, max - min);
  const clamped = Math.max(min, Math.min(max, value));
  // LTR left-to-right numeric scale inside an explicit dir="ltr" bar so lower is left, higher is right
  const markerPct = ((clamped - min) / span) * 100;
  const formattedVal = Number.isInteger(value) ? value.toLocaleString('fa-IR') : value.toFixed(2);
  const formattedMax = Number.isInteger(max) ? max.toLocaleString('fa-IR') : max.toFixed(2);

  return (
    <div className="p-4 sm:p-5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-[var(--pnh-text)]">{label}</span>
        <span className="text-sm font-extrabold text-[var(--pnh-primary-text)]">
          {formattedVal} از {formattedMax} {unit}
        </span>
      </div>

      {/* Segmented normative bar */}
      <div className="relative pt-5 pb-1" dir="ltr">
        {/* Floating score indicator dot & stem */}
        <div
          className="absolute top-0 -translate-x-1/2 flex flex-col items-center pointer-events-none"
          style={{ left: `${Math.max(3, Math.min(97, markerPct))}%` }}
        >
          <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] shadow-sm whitespace-nowrap">
            {formattedVal}
          </span>
          <span className="w-0.5 h-2 bg-[var(--pnh-btn-bg)]" />
        </div>

        <div
          className="flex w-full h-3.5 rounded-full overflow-hidden border border-[var(--pnh-border)] bg-[var(--pnh-surface-muted)]"
          role="img"
          aria-label={`${label}: ${formattedVal} از ${formattedMax}`}
        >
          {bands.map((band, idx) => {
            const bandSpan = Math.max(0, band.to - band.from);
            const widthPct = (bandSpan / span) * 100;
            return (
              <div
                key={`${band.label}-${idx}`}
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: TONE_BG[band.tone],
                  borderRight: idx < bands.length - 1 ? '1px solid var(--pnh-border)' : 'none',
                }}
                title={`${band.label} (${band.from}–${band.to})`}
              />
            );
          })}
        </div>
      </div>

      {/* Band legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {bands.map((band, idx) => {
          const isCurrent = clamped >= band.from && clamped <= band.to;
          return (
            <div
              key={`${band.label}-legend-${idx}`}
              className="inline-flex items-center gap-1.5 text-[11.5px]"
              style={{
                color: isCurrent ? TONE_COLOR[band.tone] : 'var(--pnh-text-muted)',
                fontWeight: isCurrent ? 800 : 500,
              }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 border"
                style={{
                  backgroundColor: TONE_BG[band.tone],
                  borderColor: TONE_BORDER[band.tone],
                }}
              />
              <span>
                {band.label} ({Number.isInteger(band.from) ? band.from : band.from.toFixed(1)}–
                {Number.isInteger(band.to) ? band.to : band.to.toFixed(1)})
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface RadarAxis {
  label: string;
  shortLabel?: string;
  value: number;
  max: number;
  note?: string;
}

/**
 * Clean Japandi SVG Radar/Spider Chart for multi-dimensional profiles (3 to 9 axes).
 */
export const ProfileRadarChart: React.FC<{
  title?: string;
  axes: RadarAxis[];
  className?: string;
}> = ({ title, axes, className = '' }) => {
  if (axes.length < 3) return null;

  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 98;
  const levels = [0.25, 0.5, 0.75, 1];
  const n = axes.length;

  const polar = (angleRad: number, r: number) => ({
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  });

  const angles = axes.map((_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / n);

  const dataPoints = axes.map((axis, i) => {
    const ratio = Math.max(0.06, Math.min(1, axis.max > 0 ? axis.value / axis.max : 0));
    return polar(angles[i], radius * ratio);
  });

  const dataPolygon = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div
      className={`p-4 sm:p-5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] ${className}`}
    >
      {title && (
        <h4 className="text-sm font-bold text-[var(--pnh-text)] mb-3 text-center">{title}</h4>
      )}
      <div className="flex justify-center">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full max-w-[330px] h-auto overflow-visible"
          role="img"
          aria-label={title || 'نمودار نیمرخ ابعاد آزمون'}
        >
          {/* Reference concentric polygons */}
          {levels.map((lvl) => {
            const ringPts = angles
              .map((a) => {
                const p = polar(a, radius * lvl);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(' ');
            return (
              <polygon
                key={lvl}
                points={ringPts}
                fill={lvl === 1 ? 'var(--pnh-surface)' : 'none'}
                fillOpacity={lvl === 1 ? 0.55 : 0}
                stroke="var(--pnh-border)"
                strokeWidth={lvl === 0.5 ? '1.15' : '0.85'}
                strokeDasharray={lvl === 0.5 ? '3 3' : undefined}
              />
            );
          })}

          {/* Radial spokes */}
          {angles.map((a, idx) => {
            const end = polar(a, radius);
            return (
              <line
                key={`spoke-${idx}`}
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke="var(--pnh-border)"
                strokeWidth="0.9"
                opacity="0.7"
              />
            );
          })}

          {/* Filled profile area */}
          <polygon
            points={dataPolygon}
            fill="var(--pnh-primary)"
            fillOpacity="0.22"
            stroke="var(--pnh-primary-strong)"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Vertices */}
          {dataPoints.map((p, idx) => (
            <circle
              key={`pt-${idx}`}
              cx={p.x}
              cy={p.y}
              r="4"
              fill="var(--pnh-surface)"
              stroke="var(--pnh-primary-strong)"
              strokeWidth="2"
            />
          ))}

          {/* Persian Axis Labels */}
          {axes.map((axis, idx) => {
            const labelPos = polar(angles[idx], radius + 28);
            const pct = axis.max > 0 ? Math.round((axis.value / axis.max) * 100) : 0;
            const anchor =
              Math.abs(labelPos.x - cx) < 12
                ? 'middle'
                : labelPos.x > cx
                  ? 'start'
                  : 'end';
            return (
              <g key={`lbl-${idx}`}>
                <text
                  x={labelPos.x}
                  y={labelPos.y - 3}
                  textAnchor={anchor}
                  fill="var(--pnh-text)"
                  fontSize="11"
                  fontWeight="700"
                >
                  {axis.shortLabel || axis.label}
                </text>
                <text
                  x={labelPos.x}
                  y={labelPos.y + 11}
                  textAnchor={anchor}
                  fill="var(--pnh-text-muted)"
                  fontSize="10"
                  fontWeight="600"
                >
                  {pct.toLocaleString('fa-IR')}٪
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export interface DimensionBarItem {
  label: string;
  value: number;
  max: number;
  displayValue: string;
  levelLabel: string;
  tone: ChartTone;
  cutoffPct?: number;
  description?: string;
}

/**
 * Horizontal scientific profile bars with optional reference cutoff tick mark.
 */
export const DimensionProfileBars: React.FC<{
  title?: string;
  subtitle?: string;
  items: DimensionBarItem[];
}> = ({ title, subtitle, items }) => {
  if (!items.length) return null;

  return (
    <div className="p-4 sm:p-5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-4">
      {(title || subtitle) && (
        <div className="space-y-1">
          {title && <h4 className="text-sm font-bold text-[var(--pnh-text)]">{title}</h4>}
          {subtitle && <p className="text-xs text-[var(--pnh-text-muted)]">{subtitle}</p>}
        </div>
      )}

      <div className="space-y-3.5">
        {items.map((item, idx) => {
          const pct = Math.max(0, Math.min(100, item.max > 0 ? (item.value / item.max) * 100 : 0));
          return (
            <div key={`${item.label}-${idx}`} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[var(--pnh-text)]">{item.label}</span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-bold border"
                    style={{
                      backgroundColor: TONE_BG[item.tone],
                      color: TONE_COLOR[item.tone],
                      borderColor: TONE_BORDER[item.tone],
                    }}
                  >
                    {item.levelLabel}
                  </span>
                </div>
                <span className="font-bold text-[var(--pnh-text-muted)]">{item.displayValue}</span>
              </div>

              <div
                className="relative w-full h-2.5 rounded-full bg-[var(--pnh-surface-muted)] overflow-visible border border-[var(--pnh-border)]/50"
                dir="ltr"
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: TONE_COLOR[item.tone],
                  }}
                />
                {typeof item.cutoffPct === 'number' && (
                  <span
                    title="آستانه توجه بالینی"
                    className="absolute top-[-3px] bottom-[-3px] w-[2px] rounded-full bg-[var(--pnh-text)] opacity-45"
                    style={{ left: `${Math.max(0, Math.min(100, item.cutoffPct))}%` }}
                  />
                )}
              </div>

              {item.description && (
                <p className="text-xs text-[var(--pnh-text-muted)] leading-relaxed">
                  {item.description}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
