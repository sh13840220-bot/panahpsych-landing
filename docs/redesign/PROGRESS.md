# PANAH UI/UX Redesign — Master Progress Log

> **Last updated:** 2026-12-14  
> **Active scope:** `panahpsych-landing`, `panahpsych-app`, `panahpsych-contract`  
> **Target branch in all repos:** `redesign/ui-v2`

---

## 1. Approved Decisions & Hard Constraints

1. **No Figma MCP calls:** Account is Starter / View seat; design system and redesigned screens are delivered as a live, clickable React preview on `redesign/ui-v2` branches.
2. **Branching & Git hygiene:**
   - `panahpsych-landing`: branched from `feature/client-appointment-dashboard` (`eb4dab3`).
   - `panahpsych-app`: branched from `main` (`2f67e88`).
   - `panahpsych-contract`: branched from `main` (`008decb`).
   - Local commits only — **never push, merge, or deploy** without Sina's explicit approval.
3. **Immutability rules:**
   - Do **not** alter Supabase migrations, Edge Functions, RPC calls, auth flows, routes, payment code paths (Zibal/Blu/DigiPay, `PaymentStep.tsx` logic), `AuthContext`, `lib/*`, `booking/*.ts`, `types.ts`, `visitSchedule.ts`, `connection.ts`, or `wrangler.jsonc`.
   - Preserve every user-visible Persian string verbatim (verified with `persian_strings.mjs`).
   - Preserve `panah_logo_dark.webp` / `panah_logo_light.webp`, footer integrations, payment logos, and eNAMAD badge.
   - No new npm dependencies and no lockfile changes (`bun.lock`, `package-lock.json` untouched).
   - Never use real patient or therapist data.
4. **Brand & Theme Architecture (Decisions 1–3):**
   - **Landing & App brand tokens** come from the codebase (`AbarLow`/`AbarMid` fonts + olive/earth palette: `#E2E4DD`, `#F3F4F0`, `#7D8B70`, `#20301E`, `#7F634A`, `#47443E`, `#68635B`, `#A3B69A`, `#B69472`, etc.). Note `AGENTS.md` mentions `Vazirmatn` / `#A8C5C0` — report this mismatch in the final report.
   - **Contract branding (Decision 1):** Move `panahpsych-contract` screen UI onto PANAH's Japandi olive/earth light palette and `AbarLow`/`AbarMid` fonts (copy 10 `Abar*.woff` files into `panahpsych-contract/public/fonts/`). Print/PDF stays formal B&W with A4 20mm margins and identical layout; `.article h2` and box headings `#000` inside `@media print`. Re-skin `public/discipline.html` in Stage 4. No dark mode on contract.
   - **Theme defaults (Decision 2):** Keep existing theme toggle mechanisms (`landing`: `:root` light + `body.dark-mode` dark; `app`: `:root` dark + `.light-theme` light; `contract`: `:root` light only). Split CSS into repo-specific `src/styles/palette.css` + byte-identical `src/styles/tokens.css` (semantic `--pnh-*` aliases + spacing/radius/type/motion + Tailwind v4 `@theme`). Contrast fixes added as derived variables in `palette.css` without altering existing hex values.
   - **Contract DOM contract (Decision 3):** Preserve verbatim all selectors used by `panahpsych-contract/index.html` inline script: `#contractForm`, `#submitBtn`, `#mainSubmitBtn`, `#downloadPdfBtn`, `#full_name`, `#email`, `#phone`, `#national_id`, `#father_name`, `#medical_id`, `#sheba`, `#address`, `input[type="file"]`, `#signature_file`, `main.print-container`, `.no-print`, button `span` children, `form="contractForm"`, and `type="submit"`.

---

## 2. Repo Status & Baseline Metrics

| Repo | Branch | Base Commit | Current HEAD | Baseline `lint` | Baseline `build` | Baseline JS (KB) | Baseline CSS (KB) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `panahpsych-landing` | `redesign/ui-v2` | `eb4dab3` | `1b47c44` (Stage 1 commit next) | PASS (`0`) | PASS (`0`) | `1059.45` | `65.91` |
| `panahpsych-app` | `redesign/ui-v2` | `2f67e88` | `d814636` | PASS (`0`) | PASS (`0`) | `491.30` | `69.51` |
| `panahpsych-contract` | `redesign/ui-v2` | `008decb` | `f916fe0` | PASS (`0`) | PASS (`0`) | `370.50` | `29.52` |

- Persian string baselines saved in `<artifact_dir>/scratch/baseline_panahpsych-{landing,app,contract}.json` via `persian_strings.mjs`.
- `lucide-react` verified present in `package.json` of all three repos.

---

## 3. Stage & Step Checklist

- [x] **Stage 0.1:** Verify clean working trees & create `redesign/ui-v2` branches in all 3 repos.
- [x] **Stage 0.2:** Create master `PROGRESS.md` + pointers and commit (`docs: start redesign progress log`).
- [x] **Stage 0.3:** Run baseline `npm run lint` and `npm run build` in all 3 repos & record bundle sizes.
- [x] **Stage 0.4:** Generate Persian string baseline JSONs (`persian_strings.mjs`).
- [x] **Stage 1.1:** Audit all routes, views, and UX issues (`docs/redesign/AUDIT.md`) + capture "before" screenshots (390px & 1440px; normal & print for contract).
- [x] **Stage 1.2–1.3:** Extract tokens, compute WCAG contrast, define derived scale (`docs/redesign/TOKENS.md`).
- [x] **Stage 2.1:** Create `src/styles/palette.css` and byte-identical `src/styles/tokens.css` in all 3 repos; copy `Abar*.woff` to `panahpsych-contract/public/fonts/` (`palette_check.mjs`: 0 mismatches; tokens SHA256 verified identical; Stage 2.1 lint & build PASS across all 3 repos).
- [x] **Stage 2.2:** Create `src/ui/` RTL-safe design system primitives across repos.
- [x] **Stage 2.3:** Create dev-only `preview.html` + `src/preview/main.tsx` gallery in all 3 repos and verify `dist/` has no preview artifacts.
- [ ] **Stage 3 (Approval Gate):** Redesign key screens across all 3 repos, verify lint/build/Persian diff/screenshots, verify Contract DOM contract, write `redesign_preview.md`, commit, and **STOP for Sina's approval**.
- [ ] **Stage 4 (Post-approval):** Full rollout to all remaining screens & components; re-skin `discipline.html`; clean unused CSS.
- [ ] **Stage 5 (Post-approval):** Final lint/build/bundle comparison, Persian diff check, full browser functional + accessibility verification, and 8-section Persian report.

---

## 4. Open Questions / Notes

- `AGENTS.md` in `panahpsych-landing` references `Vazirmatn` and `#A8C5C0` whereas production CSS uses `AbarLow`/`AbarMid` and olive `#7D8B70` / `#20301E`. Flagged for Stage 3 preview & final report.
- WCAG contrast check on `#737970` over `#E2E4DD` (~3.9:1) to be documented in `TOKENS.md` with derived `--text-muted-strong`.

---

## 5. How to Resume (For Next Agent)

1. Verify all 3 repos are checked out on `redesign/ui-v2` and inspect the latest commit hashes above.
2. Check which checklist item in Section 3 is next unchecked (`[ ]`).
3. Read `docs/redesign/AUDIT.md` and `docs/redesign/TOKENS.md` (once created in Stage 1) before editing UI code.
4. Keep `persian_strings.mjs` in `<artifact_dir>/scratch/` and re-run it at Stage 3 and Stage 5 to confirm zero unintended copy changes.
5. Never push branches, modify Supabase/backend/payment logic, or touch lockfiles.
