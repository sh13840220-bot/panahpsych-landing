import React from 'react';
import type { AssessmentKey, SceneTheme } from './catalog';

/* ============================================================================
   PANAH Japandi Assessment Iconography & Editorial Illustrations
   Strictly follows PANAH Design Language v1.0:
   - Outline-only, rounded, simple strokes (no filled cartoon icons, no emojis)
   - Light metaphor: Morning window light, soft horizon, organic botanical stems,
     tranquil ripples, balanced stones
   - 100% theme-aware using --pnh-* CSS custom properties (Light & Dark modes)
   ============================================================================ */

export interface TestEmblemIconProps {
  testKey: AssessmentKey;
  className?: string;
}

/** Unique, calm, rounded outline-only emblem for each of the 11 PANAH assessments. */
export const TestEmblemIcon: React.FC<TestEmblemIconProps> = ({
  testKey,
  className = 'w-6 h-6',
}) => {
  const common = {
    viewBox: '0 0 28 28',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className,
    'aria-hidden': true as const,
  };

  switch (testKey) {
    case 'ROSENBERG':
      // Calm sunlit mirror arch — self-worth & reflective clarity
      return (
        <svg {...common}>
          <path
            d="M7 22V12.5C7 8.36 10.13 5 14 5C17.87 5 21 8.36 21 12.5V22"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M5 22H23" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
          <circle cx="14" cy="12.5" r="2.75" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M11 18.2C11.9 17.1 12.9 16.6 14 16.6C15.1 16.6 16.1 17.1 17 18.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'GAD7':
      // Concentric calm water ripples — quieting persistent worry
      return (
        <svg {...common}>
          <circle cx="14" cy="14" r="9.5" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3.5 3" opacity="0.65" />
          <circle cx="14" cy="14" r="6" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="14" cy="14" r="2.3" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );

    case 'DASS21':
      // Three layered serene horizon waves — Depression, Anxiety, Stress balance
      return (
        <svg {...common}>
          <path
            d="M4.5 9.5C7.2 7.4 10.5 7.4 14 9.5C17.5 11.6 20.8 11.6 23.5 9.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M4.5 14.5C7.2 12.4 10.5 12.4 14 14.5C17.5 16.6 20.8 16.6 23.5 14.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M4.5 19.5C7.2 17.4 10.5 17.4 14 19.5C17.5 21.6 20.8 21.6 23.5 19.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      );

    case 'BDI2':
      // Morning dawn rising over quiet hills — "Light after darkness"
      return (
        <svg {...common}>
          <path d="M4 19.5H24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M9 19.5C9 16.74 11.24 14.5 14 14.5C16.76 14.5 19 16.74 19 19.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path d="M14 7.5V10.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8.5 10.5L10.3 12.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
          <path d="M19.5 10.5L17.7 12.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
          <path d="M6.5 22.5H21.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
        </svg>
      );

    case 'BAI':
      // Calm breath curve & autonomic rhythm
      return (
        <svg {...common}>
          <path
            d="M4 15.5H8.5L11 9.5L14.5 19L17.5 12.5L19.5 15.5H24"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 22C10.5 20.4 17.5 20.4 21 22"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.6"
          />
        </svg>
      );

    case 'SCL90':
      // Minimal nine-point radial compass / clinical overview
      return (
        <svg {...common}>
          <circle cx="14" cy="14" r="9" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          <circle cx="14" cy="14" r="3" stroke="currentColor" strokeWidth="1.6" />
          <path d="M14 5V8.5M14 19.5V23M5 14H8.5M19.5 14H23" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" />
          <path d="M7.8 7.8L10.2 10.2M17.8 17.8L20.2 20.2M20.2 7.8L17.8 10.2M10.2 17.8L7.8 20.2" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'CFI':
      // Branching pathways — cognitive flexibility & multiple perspectives
      return (
        <svg {...common}>
          <path d="M14 23V14" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
          <path
            d="M14 14C14 10.5 11.2 8.5 7.5 8.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M14 14C14 10.5 16.8 8.5 20.5 8.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path d="M14 14V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          <circle cx="7.5" cy="8.5" r="2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="20.5" cy="8.5" r="2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="14" cy="5.5" r="1.75" stroke="currentColor" strokeWidth="1.45" />
        </svg>
      );

    case 'BARON':
      // Overlapping harmonic circles — emotional & interpersonal resonance
      return (
        <svg {...common}>
          <circle cx="11" cy="14" r="6" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="17" cy="14" r="6" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="14" cy="14" r="1.4" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );

    case 'MBTI':
      // Four balanced soft-cornered quadrants — 4 preference axes
      return (
        <svg {...common}>
          <rect x="5" y="5" width="7.5" height="7.5" rx="2.4" stroke="currentColor" strokeWidth="1.55" />
          <rect x="15.5" y="5" width="7.5" height="7.5" rx="2.4" stroke="currentColor" strokeWidth="1.55" opacity="0.7" />
          <rect x="5" y="15.5" width="7.5" height="7.5" rx="2.4" stroke="currentColor" strokeWidth="1.55" opacity="0.7" />
          <rect x="15.5" y="15.5" width="7.5" height="7.5" rx="2.4" stroke="currentColor" strokeWidth="1.55" />
        </svg>
      );

    case 'NEOFFI':
      // Clean five-point minimal pentagon — Big Five personality traits
      return (
        <svg {...common}>
          <path
            d="M14 4.8L22.6 11.1L19.3 21.2H8.7L5.4 11.1L14 4.8Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="14" r="2.2" stroke="currentColor" strokeWidth="1.45" opacity="0.7" />
        </svg>
      );

    case 'NEO240':
      // Layered double pentagon constellation — 5 domains + 30 deep facets
      return (
        <svg {...common}>
          <path
            d="M14 4.2L23.2 10.9L19.7 21.8H8.3L4.8 10.9L14 4.2Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <path
            d="M14 8.5L19.2 12.3L17.2 18.4H10.8L8.8 12.3L14 8.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
            opacity="0.7"
          />
          <path d="M14 4.2V8.5M23.2 10.9L19.2 12.3M19.7 21.8L17.2 18.4M8.3 21.8L10.8 18.4M4.8 10.9L8.8 12.3" stroke="currentColor" strokeWidth="1.15" opacity="0.45" />
        </svg>
      );
  }
};

/**
 * Calm Japandi editorial SVG scene illustrations for hero banners and quiz intros.
 * Uses only morning light beams, arched windows, quiet hills, ripples, balanced stones,
 * and delicate botanical branches — strictly aligned with PANAH Design Language v1.0.
 */
export const AssessmentSceneIllustration: React.FC<{
  theme: SceneTheme;
  className?: string;
}> = ({ theme, className = 'w-full h-auto' }) => {
  if (theme === 'catalog-hero') {
    return (
      <svg
        viewBox="0 0 360 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="pnh-sun-glow" cx="50%" cy="42%" r="54%">
            <stop offset="0%" stopColor="var(--pnh-primary)" stopOpacity="0.22" />
            <stop offset="65%" stopColor="var(--pnh-accent)" stopOpacity="0.08" />
            <stop offset="100%" stopColor="var(--pnh-surface)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Ambient morning light wash */}
        <ellipse cx="180" cy="112" rx="150" ry="96" fill="url(#pnh-sun-glow)" />

        {/* Arched Japandi window frame */}
        <path
          d="M114 196V98C114 61.5 143.5 32 180 32C216.5 32 246 61.5 246 98V196"
          stroke="var(--pnh-primary)"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M126 196V100C126 70.2 150.2 46 180 46C209.8 46 234 70.2 234 100V196"
          stroke="var(--pnh-border)"
          strokeWidth="1.1"
          strokeDasharray="4 4"
        />
        {/* Soft dawn sun */}
        <circle cx="180" cy="108" r="24" fill="var(--pnh-accent)" opacity="0.14" />
        <circle cx="180" cy="108" r="15" stroke="var(--pnh-accent)" strokeWidth="1.4" opacity="0.75" />

        {/* Diagonal soft window light rays */}
        <path d="M148 134L86 196" stroke="var(--pnh-primary)" strokeWidth="1" opacity="0.25" strokeLinecap="round" />
        <path d="M180 144L130 196" stroke="var(--pnh-primary)" strokeWidth="1" opacity="0.2" strokeLinecap="round" />
        <path d="M214 134L174 196" stroke="var(--pnh-accent)" strokeWidth="1" opacity="0.22" strokeLinecap="round" />

        {/* Quiet rolling hills inside window */}
        <path
          d="M116 170C140 154 166 156 188 168C208 179 226 177 244 166"
          stroke="var(--pnh-primary-text)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M116 184C144 172 178 174 206 184C220 189 233 188 244 184"
          stroke="var(--pnh-primary)"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Minimal olive/cypress botanical stem on the left */}
        <path
          d="M66 196C68 156 79 124 98 92"
          stroke="var(--pnh-primary-text)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path d="M77 152C64 146 57 136 60 125C71 129 77 139 77 152Z" stroke="var(--pnh-primary)" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="M84 128C97 124 105 114 104 103C92 106 85 116 84 128Z" stroke="var(--pnh-primary)" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="M71 174C59 170 52 162 53 152C64 155 70 163 71 174Z" stroke="var(--pnh-primary)" strokeWidth="1.3" strokeLinejoin="round" opacity="0.75" />

        {/* Balanced Zen pebbles on the right */}
        <ellipse cx="288" cy="186" rx="28" ry="10" stroke="var(--pnh-accent)" strokeWidth="1.45" opacity="0.8" />
        <ellipse cx="288" cy="170" rx="19" ry="7.5" stroke="var(--pnh-primary-text)" strokeWidth="1.45" opacity="0.75" />
        <ellipse cx="288" cy="158" rx="11" ry="5" stroke="var(--pnh-primary)" strokeWidth="1.4" opacity="0.7" />

        {/* Ground line */}
        <path d="M36 196H324" stroke="var(--pnh-border)" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (theme === 'mood-emotion') {
    // Dawn horizon over calm hills — Light after darkness
    return (
      <svg viewBox="0 0 260 130" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
        <circle cx="130" cy="84" r="46" fill="var(--pnh-primary)" opacity="0.09" />
        <path d="M98 86C98 68.3 112.3 54 130 54C147.7 54 162 68.3 162 86" stroke="var(--pnh-accent)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M130 28V42M92 44L102 54M168 44L158 54" stroke="var(--pnh-accent)" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        <path d="M22 92C60 76 96 76 130 92C164 108 200 106 238 88" stroke="var(--pnh-primary-text)" strokeWidth="1.55" strokeLinecap="round" opacity="0.8" />
        <path d="M22 108C70 96 124 98 174 108C198 113 218 112 238 106" stroke="var(--pnh-primary)" strokeWidth="1.35" strokeLinecap="round" opacity="0.6" />
      </svg>
    );
  }

  if (theme === 'calm-nervous') {
    // Tranquil water ripples & balanced stones
    return (
      <svg viewBox="0 0 260 130" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
        <ellipse cx="130" cy="90" rx="88" ry="20" stroke="var(--pnh-primary)" strokeWidth="1.2" opacity="0.35" strokeDasharray="4 4" />
        <ellipse cx="130" cy="90" rx="60" ry="13.5" stroke="var(--pnh-primary)" strokeWidth="1.4" opacity="0.6" />
        <ellipse cx="130" cy="88" rx="30" ry="8.5" fill="var(--pnh-surface-muted)" stroke="var(--pnh-primary-text)" strokeWidth="1.55" />
        <ellipse cx="130" cy="73" rx="20" ry="6.5" fill="var(--pnh-surface)" stroke="var(--pnh-accent)" strokeWidth="1.5" />
        <ellipse cx="130" cy="61" rx="11" ry="4.5" fill="var(--pnh-surface-elevated)" stroke="var(--pnh-primary)" strokeWidth="1.45" />
        <path d="M44 36C66 28 84 28 104 36" stroke="var(--pnh-primary)" strokeWidth="1.25" strokeLinecap="round" opacity="0.45" />
        <path d="M162 42C182 35 198 35 216 42" stroke="var(--pnh-accent)" strokeWidth="1.25" strokeLinecap="round" opacity="0.45" />
      </svg>
    );
  }

  if (theme === 'skills-growth') {
    // Organic botanical olive branch unfolding toward morning light
    return (
      <svg viewBox="0 0 260 130" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
        <circle cx="186" cy="46" r="34" fill="var(--pnh-primary)" opacity="0.09" />
        <path d="M46 106C84 82 128 66 184 52" stroke="var(--pnh-primary-text)" strokeWidth="1.65" strokeLinecap="round" />
        <path d="M90 82C78 68 78 52 88 44C99 52 100 68 90 82Z" stroke="var(--pnh-primary)" strokeWidth="1.45" strokeLinejoin="round" />
        <path d="M118 70C128 84 142 88 154 82C146 69 132 65 118 70Z" stroke="var(--pnh-accent)" strokeWidth="1.45" strokeLinejoin="round" />
        <path d="M144 62C136 48 139 34 150 28C159 37 157 52 144 62Z" stroke="var(--pnh-primary)" strokeWidth="1.45" strokeLinejoin="round" />
        <path d="M184 52C194 42 208 42 216 50C207 59 193 59 184 52Z" stroke="var(--pnh-primary-text)" strokeWidth="1.45" strokeLinejoin="round" />
      </svg>
    );
  }

  // 'personality-self': Sunlit archway & subtle geometric compass
  return (
    <svg viewBox="0 0 260 130" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path d="M88 112V62C88 38.8 106.8 20 130 20C153.2 20 172 38.8 172 62V112" stroke="var(--pnh-primary)" strokeWidth="1.5" opacity="0.7" />
      <circle cx="130" cy="64" r="24" stroke="var(--pnh-accent)" strokeWidth="1.35" strokeDasharray="3 3" opacity="0.7" />
      <path d="M130 46L143 64L130 82L117 64L130 46Z" stroke="var(--pnh-primary-text)" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="130" cy="64" r="3.2" stroke="var(--pnh-accent)" strokeWidth="1.5" />
      <path d="M44 112H216" stroke="var(--pnh-border)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Quiet ambient progress companion embedded inside the quiz screen.
 * As progress increases (0 → 1), gentle botanical leaves unfurl and the soft sun brightens,
 * creating subtle visual rhythm that reduces cognitive fatigue without distraction.
 */
export const QuizAtmosphereCanvas: React.FC<{
  progressRatio: number; // 0..1
  className?: string;
}> = ({ progressRatio, className = '' }) => {
  const clamped = Math.max(0, Math.min(1, progressRatio));
  const sunY = 40 - clamped * 16; // rises gently from y=40 to y=24
  const leaf1 = clamped >= 0.15 ? 1 : 0.25;
  const leaf2 = clamped >= 0.4 ? 1 : 0.2;
  const leaf3 = clamped >= 0.65 ? 1 : 0.2;
  const leaf4 = clamped >= 0.88 ? 1 : 0.2;

  return (
    <svg
      viewBox="0 0 180 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft rising dawn circle */}
      <circle
        cx="148"
        cy={sunY}
        r="12"
        fill="var(--pnh-accent)"
        opacity={0.1 + clamped * 0.14}
        style={{ transition: 'cy 400ms var(--pnh-ease), opacity 400ms var(--pnh-ease)' }}
      />
      <circle
        cx="148"
        cy={sunY}
        r="7.5"
        stroke="var(--pnh-accent)"
        strokeWidth="1.25"
        opacity={0.45 + clamped * 0.45}
        style={{ transition: 'cy 400ms var(--pnh-ease), opacity 400ms var(--pnh-ease)' }}
      />

      {/* Quiet ground horizon */}
      <path d="M8 46H172" stroke="var(--pnh-border)" strokeWidth="1.2" strokeLinecap="round" />

      {/* Horizontal botanical stem with 4 progressive milestone leaves */}
      <path
        d="M22 44C46 34 78 28 118 28"
        stroke="var(--pnh-primary-text)"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M44 36C39 27 42 20 50 18C54 25 52 32 44 36Z"
        stroke="var(--pnh-primary)"
        strokeWidth="1.35"
        strokeLinejoin="round"
        opacity={leaf1}
        style={{ transition: 'opacity 350ms var(--pnh-ease)' }}
      />
      <path
        d="M66 31C72 39 81 41 88 37C83 30 74 28 66 31Z"
        stroke="var(--pnh-primary)"
        strokeWidth="1.35"
        strokeLinejoin="round"
        opacity={leaf2}
        style={{ transition: 'opacity 350ms var(--pnh-ease)' }}
      />
      <path
        d="M88 28C84 19 88 12 96 11C100 18 97 25 88 28Z"
        stroke="var(--pnh-primary)"
        strokeWidth="1.35"
        strokeLinejoin="round"
        opacity={leaf3}
        style={{ transition: 'opacity 350ms var(--pnh-ease)' }}
      />
      <path
        d="M116 28C122 21 130 21 135 27C129 33 121 33 116 28Z"
        stroke="var(--pnh-accent)"
        strokeWidth="1.35"
        strokeLinejoin="round"
        opacity={leaf4}
        style={{ transition: 'opacity 350ms var(--pnh-ease)' }}
      />
    </svg>
  );
};

/** Concentric calm breathing ring SVG for optional mindful breaks on longer assessments. */
export const BreathingRingArt: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle
      cx="60"
      cy="60"
      r="50"
      stroke="var(--pnh-primary)"
      strokeWidth="1.2"
      strokeDasharray="4 4"
      opacity="0.45"
      className="pnh-breath-ring-outer"
    />
    <circle
      cx="60"
      cy="60"
      r="36"
      fill="var(--pnh-primary)"
      opacity="0.1"
      className="pnh-breath-ring-mid"
    />
    <circle
      cx="60"
      cy="60"
      r="36"
      stroke="var(--pnh-primary)"
      strokeWidth="1.5"
      opacity="0.7"
      className="pnh-breath-ring-mid"
    />
    <circle
      cx="60"
      cy="60"
      r="18"
      stroke="var(--pnh-accent)"
      strokeWidth="1.6"
      opacity="0.9"
      className="pnh-breath-ring-core"
    />
  </svg>
);
