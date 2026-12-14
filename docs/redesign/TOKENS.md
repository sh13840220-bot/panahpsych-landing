# PANAH Design Tokens & Contrast Specification

> **Source of truth:** `panahpsych-landing/src/styles/tokens.css` (byte-identical across all three repos) + repo-specific `src/styles/palette.css`.  
> **Reference document:** `C:\Users\parsa\OneDrive\Documents\PANAH_DESIGN_LANGUAGE_v1.0.md`  
> **Note on `AGENTS.md` discrepancy:** `AGENTS.md` mentions `Vazirmatn` and `#A8C5C0`, whereas the actual production codebases (`panahpsych-landing` and `panahpsych-app`) use `AbarLow`/`AbarMid` and the olive/earth Japandi palette documented below. Per product direction, existing code brand values are preserved; `panahpsych-contract` (previously `Vazirmatn` + `#0d9488`) is unified onto this screen palette and `AbarLow`/`AbarMid` fonts while keeping formal B&W print/PDF output.

---

## 1. Existing Brand Tokens (Preserved Unchanged)

### 1.1 Light Palette (`landing` `:root`, `app` `.light-theme`, `contract` `:root`)

| Token | Value | Landing | App | Contract (New Unified) |
| --- | --- | --- | --- | --- |
| `--bg-main` | `#E2E4DD` | Yes | Yes | Yes |
| `--bg-secondary` | `#D7DCD4` | Derived / gradient | Yes | Yes |
| `--bg-light` | `#ECEEE9` | `--header-bg` | Yes | Yes |
| `--bg-card` | `#F3F4F0` | Yes | Yes | Yes |
| `--bg-card-2` | `#DDE1DA` | `--icon-bg` | Yes | Yes |
| `--color-primary` | `#7D8B70` | Yes | Yes | Yes |
| `--color-primary-dark` | `#20301E` | Yes | Yes | Yes |
| `--color-primary-light` | `#B6C1AB` | — | Yes | Yes |
| `--color-primary-very-light` | `#D3DCD0` | Badge bg | Yes | Yes |
| `--color-accent` | `#7F634A` | Yes | Yes | Yes |
| `--color-accent-dark` | `#7F634A` | Yes | Yes | Yes |
| `--color-accent-light` | `#9B8056` | Status border | Yes | Yes |
| `--color-accent-very-light` | `#B8A58E` | Status bg | Yes | Yes |
| `--text-primary` | `#20301E` | Yes | Yes | Yes |
| `--text-secondary` | `#737970` (landing) / `#4E554C` (app) | `#737970` | `#4E554C` | `#4E554C` |
| `--text-muted` | `#737970` | — | Yes | Yes |
| `--border-glass` | `#C5CBC3` | Yes | Yes | Yes |
| `--divider` | `#C5CBC3` | Yes | Yes | Yes |
| `--btn-primary-bg` | `#20301E` | Yes | Yes | Yes |
| `--btn-primary-text` | `#F3F4F0` | Yes | Yes | Yes |

### 1.2 Dark Palette (`landing` `body.dark-mode`, `app` `:root`)

| Token | Value | Landing | App |
| --- | --- | --- | --- |
| `--bg-main` | `#47443E` | Yes | Yes |
| `--bg-secondary` | `#514E47` | `--icon-bg` | Yes |
| `--bg-card` | `#68635B` | Yes | Yes |
| `--color-primary` | `#A3B69A` | Yes | Yes |
| `--color-primary-light` | `#B8C7B0` | — | Yes |
| `--color-primary-dark` | `#D3DDD0` (landing) / `#A3B69A` (app) | `#D3DDD0` | `#A3B69A` |
| `--color-accent` | `#B69472` | Yes | Yes |
| `--color-accent-light` | `#C8A98A` | Status text | Yes |
| `--color-accent-dark` | `#916F55` | Yes | Yes |
| `--text-primary` | `#F8F5EF` | Yes | Yes |
| `--text-secondary` | `#D8D2C8` | Yes | Yes |
| `--text-muted` | `#B7B1A7` | — | Yes |
| `--border-glass` | `#716C64` | Yes | Yes |
| `--btn-primary-bg` | `#B69472` (landing) / `#A3B69A` (app) | `#B69472` | `#A3B69A` |
| `--btn-primary-text` | `#47443E` | Yes | Yes |

> **Cross-repo CSS differences noted:**
> 1. `landing` defaults to light (`:root` light, `body.dark-mode` dark); `app` defaults to dark (`:root` dark, `.light-theme` light).
> 2. `booking.css` previously introduced separate hardcoded variables (`--paper: #fafbf7`, `--green: #224832`) instead of using `--bg-card` / `--color-primary-dark`.
> 3. `contract` previously used `Vazirmatn` + `#0d9488` teal.

---

## 2. WCAG 2.1 Contrast Audit & Derived Contrast Fixes

Target: WCAG AA (**≥ 4.5:1** for normal text, **≥ 3.0:1** for large text/UI boundaries). Existing hex values are **never overwritten**; where an existing pair fails AA for body/small text, a derived variable (`--text-muted-strong`, `--pnh-primary-text`, `--pnh-btn-text-strong`) is added to `palette.css` and used on small/body text.

| Pair | Ratio | Status | Remediation / Rule |
| --- | --- | --- | --- |
| Light `#20301E` on `#E2E4DD` | **10.90:1** | AAA Pass | Primary text on main bg |
| Light `#20301E` on `#F3F4F0` | **12.65:1** | AAA Pass | Primary text on card surface |
| Light `#4E554C` on `#E2E4DD` | **6.00:1** | AA Pass | Use as `--text-muted-strong` |
| Light `#4E554C` on `#F3F4F0` | **6.97:1** | AA Pass | Use as `--text-muted-strong` |
| Light `#737970` on `#E2E4DD` | **3.49:1** | **Fail AA** | Never use for body/small text on `#E2E4DD`; use `--text-muted-strong` (`#4E554C`) |
| Light `#737970` on `#F3F4F0` | **4.05:1** | **Fail AA** | Reserve for large headings/decorative metadata or replace with `#4E554C` |
| Light `#F3F4F0` on `#20301E` | **12.65:1** | AAA Pass | Primary dark button |
| Light `#7F634A` on `#F3F4F0` | **5.02:1** | AA Pass | Accent text on card |
| Light `#7F634A` on `#E2E4DD` | **4.33:1** | Borderline | Use `--accent-strong: #6A523C` (**5.68:1**) on `#E2E4DD` |
| Light `#7D8B70` on `#F3F4F0` | **3.28:1** | **Fail AA text** | UI/border/icon only; text uses `--pnh-primary-text: #4F5B45` (**6.52:1**) |
| Dark `#F8F5EF` on `#47443E` | **8.92:1** | AAA Pass | Primary text on dark bg |
| Dark `#F8F5EF` on `#68635B` | **5.48:1** | AA Pass | Primary text on dark card |
| Dark `#D8D2C8` on `#47443E` | **6.46:1** | AA Pass | Secondary text on dark bg |
| Dark `#D8D2C8` on `#68635B` | **3.96:1** | **Fail AA** | On `#68635B` cards use `--text-muted-strong: #EBE6DE` (**4.80:1**) |
| Dark `#B7B1A7` on `#68635B` | **2.80:1** | **Fail AA** | Replace with `--text-muted-strong` (`#EBE6DE`) or `--text-primary` |
| Dark `#47443E` on `#B69472` | **3.45:1** | **Fail AA** | Derived `--pnh-btn-text-dark: #20301E` on `#B69472` (**4.97:1**) |
| Dark `#47443E` on `#A3B69A` | **4.49:1** | Borderline | Use `#20301E` on `#A3B69A` (**6.46:1**) |

---

## 3. Derived System Tokens (`src/styles/tokens.css`)

### 3.1 Semantic Aliases (`--pnh-*`)
- `--pnh-bg`: `var(--bg-main)`
- `--pnh-bg-subtle`: `var(--bg-secondary, var(--bg-main))`
- `--pnh-surface`: `var(--bg-card)`
- `--pnh-surface-elevated`: `var(--bg-light, var(--bg-card))`
- `--pnh-surface-muted`: `var(--bg-card-2, var(--icon-bg, var(--bg-card)))`
- `--pnh-text`: `var(--text-primary)`
- `--pnh-text-muted`: `var(--text-muted-strong, var(--text-secondary))`
- `--pnh-border`: `var(--border-glass)`
- `--pnh-primary`: `var(--color-primary)`
- `--pnh-primary-strong`: `var(--color-primary-dark)`
- `--pnh-primary-text`: `var(--primary-text-accessible, var(--color-primary-dark))`
- `--pnh-accent`: `var(--color-accent)`
- `--pnh-accent-strong`: `var(--accent-strong, var(--color-accent-dark))`
- `--pnh-btn-bg`: `var(--btn-primary-bg)`
- `--pnh-btn-text`: `var(--btn-primary-text-accessible, var(--btn-primary-text))`

### 3.2 Derived Muted State Colors (Never Used for CTAs)

| State | Light FG / BG (Ratio) | Dark FG / BG (Ratio) |
| --- | --- | --- |
| `success` | `#2D5A3C` / `#E3ECE2` (**6.58:1**) | `#CBE0C5` / `#3E4A3C` (**6.67:1**) |
| `warning` | `#745329` / `#EFE7DB` (**5.69:1**) | `#E8CEAE` / `#53483B` (**5.88:1**) |
| `error` | `#8C3B35` / `#F3E5E3` (**6.13:1**) | `#F0C2BE` / `#5A3E3C` (**6.01:1**) |
| `info` | `#3D5558` / `#E2EAEB` (**6.52:1**) | `#C7DCE0` / `#3E4B4E` (**6.35:1**) |

### 3.3 Scale Tokens (8pt Grid, Radii, Shadows, Typography, Motion)
- **Spacing:** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`, `96px`.
- **Radius:** `--pnh-radius-sm: 12px`, `--pnh-radius-md: 16px`, `--pnh-radius-lg: 24px`, `--pnh-radius-xl: 32px`, `--pnh-radius-pill: 9999px`.
- **Shadows (2 soft diffuse levels):**
  - `--pnh-shadow-sm: 0 4px 16px -4px rgba(32, 48, 30, 0.06), 0 1px 3px rgba(32, 48, 30, 0.04)`
  - `--pnh-shadow-md: 0 14px 36px -10px rgba(32, 48, 30, 0.10), 0 4px 12px -2px rgba(32, 48, 30, 0.05)`
- **Glass surface:** `--pnh-glass-blur: 10px`, `--pnh-glass-bg` (`rgba(243, 244, 240, 0.78)` light / `rgba(104, 99, 91, 0.78)` dark).
- **Typography (`AbarLow` / `AbarMid`):** body `16px` (`line-height: 1.85`), small `14px` (`line-height: 1.75`), h3 `20px`, h2 `clamp(22px, 2.5vw, 28px)`, h1 `clamp(26px, 4vw, 40px)`.
- **Focus ring:** `2px solid var(--pnh-primary-strong)` with `2px` offset (`outline-offset: 2px`).
- **Motion:** `--pnh-ease: cubic-bezier(0.22, 1, 0.36, 1)`, durations `150ms` / `250ms` / `400ms`, zero bounce/elastic, disabled when `prefers-reduced-motion: reduce`.
