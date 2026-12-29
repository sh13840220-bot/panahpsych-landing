import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const SOUND_KEY = 'panah-click-sound';

function getPreference() {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

// A quiet, short tap with no sound file or audio context until the first gesture.
function playTap(context: AudioContext, navigation: boolean) {
  const start = context.currentTime;
  const source = context.createOscillator();
  const gain = context.createGain();
  source.frequency.setValueAtTime(navigation ? 630 : 480, start);
  source.frequency.exponentialRampToValueAtTime(190, start + 0.06);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.055, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.095);
  source.connect(gain).connect(context.destination);
  source.start(start);
  source.stop(start + 0.1);
}

export function SoundToggle() {
  const [enabled, setEnabled] = useState(getPreference);
  const audio = useRef<AudioContext | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element) || !event.isTrusted) return;
      const target = event.target.closest<HTMLElement>('a[href], button, summary');
      if (!target || target.matches(':disabled, [aria-disabled="true"]')) return;

      if (!reduced.matches && target.animate) {
        target.animate(
          [{ scale: '0.97', opacity: 0.78 }, { scale: '1', opacity: 1 }],
          { duration: 220, easing: 'ease-out' },
        );
      }

      const shouldPlay = target === toggle.current ? !enabled : enabled;
      if (!shouldPlay || !window.AudioContext) return;
      try {
        const context = (audio.current ??= new AudioContext());
        if (context.state === 'suspended') void context.resume().catch(() => {});
        playTap(context, target.tagName === 'A');
      } catch {
        // Audio can be blocked by browser policy. Navigation remains available.
      }
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [enabled]);

  useEffect(() => () => {
    void audio.current?.close().catch(() => {});
    audio.current = null;
  }, []);

  function toggleSound() {
    if (enabled) {
      void audio.current?.close().catch(() => {});
      audio.current = null;
    }
    setEnabled(!enabled);
    try {
      localStorage.setItem(SOUND_KEY, enabled ? 'off' : 'on');
    } catch {
      // The toggle still works for this visit.
    }
  }

  const Icon = enabled ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      ref={toggle}
      onClick={toggleSound}
      title={enabled ? 'قطع صدای کلیک' : 'فعال کردن صدای کلیک'}
      aria-label="صدای کلیک"
      aria-pressed={enabled}
      className="grid place-items-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-[var(--pnh-text)] hover:border-[var(--pnh-primary)] cursor-pointer pnh-focus-ring"
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}
