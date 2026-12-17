import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { cn } from '../ui';

export interface SearchableSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

function normalizePersian(text: string): string {
  return text
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .trim()
    .toLowerCase();
}

export function SearchableSelect({
  id,
  value,
  onChange,
  options,
  placeholder = 'انتخاب کنید',
  searchPlaceholder = 'جستجو...',
  emptyMessage = 'موردی یافت نشد.',
  disabled = false,
  ariaLabel,
  className,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 20);
    }
  }, [open]);

  const filteredOptions = useMemo(() => {
    const cleanQuery = normalizePersian(query);
    if (!cleanQuery) return options;
    return options.filter((opt) => normalizePersian(opt).includes(cleanQuery));
  }, [options, query]);

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full', className)}
      style={{ fontFamily: 'var(--pnh-font-body)' }}
    >
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        style={{ fontFamily: 'var(--pnh-font-body)' }}
        className={cn(
          'w-full min-h-[40px] px-3 py-2 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-[var(--pnh-surface)] text-sm leading-normal text-start flex items-center justify-between gap-2 transition-colors duration-[var(--pnh-duration-fast)] focus:border-[var(--pnh-primary-strong)] focus:outline-none pnh-focus-ring',
          disabled ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer hover:border-[var(--pnh-primary)]',
          value ? 'text-[var(--pnh-text)] font-medium' : 'text-[var(--pnh-text-muted)]',
        )}
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown
          className={cn(
            'w-4 h-4 shrink-0 text-[var(--pnh-text-muted)] transition-transform duration-150',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {open && !disabled && (
        <div
          role="listbox"
          style={{ fontFamily: 'var(--pnh-font-body)' }}
          className="absolute z-50 mt-1.5 w-full rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] shadow-[var(--pnh-shadow-md)] overflow-hidden"
        >
          {options.length > 6 && (
            <div className="p-2 border-b border-[var(--pnh-divider)] bg-[var(--pnh-surface)]">
              <div className="relative flex items-center">
                <Search
                  className="w-3.5 h-3.5 text-[var(--pnh-text-muted)] absolute start-2.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  style={{ fontFamily: 'var(--pnh-font-body)' }}
                  className="w-full ps-8 pe-2.5 py-1.5 rounded-[var(--pnh-radius-sm)] border border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)] text-xs text-[var(--pnh-text)] placeholder:text-[var(--pnh-text-muted)] focus:border-[var(--pnh-primary-strong)] focus:outline-none"
                />
              </div>
            </div>
          )}

          <ul className="max-h-56 overflow-y-auto p-1 pnh-scrollbar">
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-2.5 text-xs text-[var(--pnh-text-muted)] text-center">
                {emptyMessage}
              </li>
            ) : (
              filteredOptions.map((option) => {
                const selected = option === value;
                return (
                  <li key={option}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        onChange(option);
                        setOpen(false);
                      }}
                      style={{ fontFamily: 'var(--pnh-font-body)' }}
                      className={cn(
                        'w-full px-3 py-2 rounded-[10px] text-sm text-start flex items-center justify-between gap-2 transition-colors cursor-pointer',
                        selected
                          ? 'bg-[var(--pnh-primary)]/15 text-[var(--pnh-primary-text)] font-semibold'
                          : 'text-[var(--pnh-text)] hover:bg-[var(--pnh-surface-muted)]',
                      )}
                    >
                      <span className="truncate">{option}</span>
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
