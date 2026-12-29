import React from 'react';
import { type Motif, type Palette } from '../lib/articleStudio';

const inks = {
  sage: ['#f3edda', '#ed9658', '#b6c09d', '#659482', '#214c45'],
  dusk: ['#f0e9e9', '#ec967e', '#bab9d9', '#797fad', '#323e63'],
  clay: ['#fbead4', '#d67147', '#edb384', '#b66b52', '#593639'],
};

// Fixed vector vocabulary. The model picks a composition, never supplies markup.
export function Artwork({ motif, palette }: { motif: Motif; palette: Palette }) {
  const [paper, sun, far, mid, deep] = inks[palette];
  return (
    <svg
      viewBox="0 0 640 360"
      xmlns="http://www.w3.org/2000/svg"
      width="1280"
      height="720"
      aria-hidden="true"
      className="studio-art"
    >
      <rect width="640" height="360" fill={paper} />
      <circle cx="320" cy="210" r="180" fill="none" stroke={mid} opacity=".35" />
      <circle cx="320" cy="210" r="162" fill="none" stroke={mid} opacity=".22" />
      <circle
        cx={motif === 'horizon' ? 320 : 450}
        cy={motif === 'horizon' ? 138 : 94}
        r={motif === 'horizon' ? 81 : 53}
        fill={sun}
      />
      <path d="M0 192 Q135 94 262 178 T640 138 V360H0Z" fill={far} />
      <path d="M0 244 Q128 269 259 220 T640 165 V360H0Z" fill={mid} />
      <path d="M0 222 Q158 176 326 276 T640 221 V360H0Z" fill={deep} />
      {motif === 'growth' && (
        <g>
          <path
            d="M315 268 Q338 170 296 101 M325 192Q341 151 386 123 M322 223Q295 192 245 177"
            fill="none"
            stroke={paper}
            strokeWidth="6"
          />
          <path d="M308 134Q226 117 244 34Q319 51 308 134 M338 166 Q342 80 436 91 Q412 162 338 166" fill={deep} />
          <path d="M304 205 Q225 215 204 145 Q285 139 304 205" fill={sun} />
          <path d="M0 360 Q306 106 640 360" fill={mid} />
          <path d="M0 360 Q275 240 640 292V360Z" fill={deep} />
        </g>
      )}
      {motif === 'bridge' && (
        <g>
          <path d="M289 240q170 13 44 43t70 77H194q-77-43 70-67t25-53" fill={far} />
          <path
            d="M85 228Q317 72 550 228L514 278Q487 181 434 250 Q393 169 362 242 Q310 151 254 234 Q204 169 176 248Q131 202 108 272Z"
            fill={paper}
          />
          <path d="M85 215Q317 59 550 215" fill="none" stroke={deep} strokeWidth="6" />
          <path d="M0 147Q136 190 218 360H0ZM640 177Q505 191 413 360H640Z" fill={deep} />
        </g>
      )}
      {motif === 'balance' && (
        <g>
          <ellipse cx="327" cy="309" rx="162" ry="15" fill={mid} />
          <ellipse cx="319" cy="263" rx="115" ry="46" fill={paper} />
          <ellipse cx="306" cy="188" rx="89" ry="31" transform="rotate(-8 306 188)" fill={deep} />
          <ellipse cx="329" cy="124" rx="60" ry="31" transform="rotate(15 329 124)" fill={sun} />
          <circle cx="310" cy="62" r="27" fill={mid} />
        </g>
      )}
      {motif === 'horizon' && (
        <g>
          <path d="M0 228 159 88 311 243 469 121 640 237V360H0Z" fill={mid} />
          <path d="M0 252 126 165 320 274 569 159 640 216V360H0Z" fill={deep} />
          <path d="M0 279H640V360H0Z" fill={far} />
          <path d="M268 282H386L294 293H403L255 310H390L235 329H433L281 360" fill={paper} />
        </g>
      )}
      <g stroke={deep} fill="none" strokeLinecap="round" strokeWidth="3">
        <path d="M76 84q14 0 23 12 4-14 21-19m8 31q9-2 17 9 2-9 13-14M534 55q10-2 17 8 6-10 15-12" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={'M0 ' + (295 + i * 17) + ' Q112 ' + (252 + i * 19) + ' 219 ' + (335 + i * 18) + 'T640 ' + (295 + i * 18)}
          fill="none"
          stroke={paper}
          opacity=".36"
        />
      ))}
    </svg>
  );
}

export async function exportArtwork(svg: SVGSVGElement) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas_unavailable');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.93));
  if (!blob) throw new Error('image_type');
  return new File([blob], 'artwork.' + blob.type.split('/')[1], { type: blob.type });
}
