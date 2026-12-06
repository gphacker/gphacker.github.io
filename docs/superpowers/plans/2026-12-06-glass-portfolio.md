# Glass 3D Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Naveen's one-page glass/3D portfolio. All content comes from validated JSON. It deploys to GitHub Pages at `https://gphacker.github.io`.

**Architecture:** Vite + strict TypeScript, with no UI framework.
- Content lives in `content/*.json`, is parsed with zod, and is validated both in a Vite build plugin and in a standalone `npm run validate`. Bad content fails the build.
- Each page section is a pure `render*(content) → HTMLElement` function that only ever sets `textContent` (never `innerHTML` with content).
- Only the hero uses WebGL (Three.js). The ParikshaHub blueprint and the agent terminal are CSS 3D + SVG.
- Delivery is staged so that every stage is deployable.

**Tech Stack:** Vite 6, TypeScript 5 (strict), Three.js r160+, zod 3, Vitest + jsdom, Playwright, pdfjs-dist (résumé text check), pdf-lib (test fixtures only), @fontsource (Space Grotesk, Instrument Serif, JetBrains Mono), tsx, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-06-glass-portfolio-design.md` (approved). Visual reference: `.superpowers/brainstorm/69832-1796572785/content/full-site.html` (approved full-page preview; copy its CSS look and structure).

## Global Constraints

- Hosting: GitHub Pages user site `https://gphacker.github.io`, repo `gphacker.github.io`, Vite `base: '/'`, deployed by GitHub Actions on push to `main`.
- Never publish the phone number. The only public contact details are email `naveengollapalli100@gmail.com`, `linkedin.com/in/naveengp`, `github.com/gphacker`, and "Hyderabad, India".
- No client/agency names, company code or company diagrams. Experience is one compact card.
- Performance (mid-range phone, 4G): LCP < 2.5 s, CLS < 0.1, INP < 200 ms. JS for the first screen ≤ 150 KB gzipped beyond Three.js core.
- WCAG AA contrast. Everything works by keyboard. `prefers-reduced-motion` stops continuous animation. All 3D content is also available as text.
- Content is never injected as HTML. Renderers use `textContent` / attributes only.
- Fonts: Space Grotesk (display/body), Instrument Serif italic (accents), JetBrains Mono (labels/terminal). Self-hosted, `font-display: swap`.
- Skill bubbles: `level` 1–5 sets the size. Cap **18** on desktop and **10** on the Light tier. Over the cap, show the highest levels and emit a build **warning** (not an error).
- Error message format: `<file> → <path>: <message>`, e.g. `skills.json → skills[13].area: "bakend" is not a defined area`.
- The agent terminal always shows the label `Illustrative replay` and its caption.
- `.gitignore` contains `.superpowers/`, `node_modules/`, `dist/`, `test-results/`, `playwright-report/`.
- Commit messages follow `<type>: <description>` (feat, fix, test, chore, docs, ci, perf, refactor).

## Review Focus

1. **Content containing `<`, `&` or quotes** (e.g. a proof line like `"<10 ms p99 & no loss"`) must render literally, never as markup. Tested in Task 5.
2. **A résumé list with 0 or 1 entries:** 0 hides every Résumé button; 1 makes the button a direct download with no menu. Tested in Task 5.
3. **Narrow screens with many bubbles** (375 px wide, 18 bubble skills, long names like "Spring Cloud Gateway"): no bubble overlaps another, the name box or the hero text box. Tested in Task 9.
4. **WebGL unavailable, context lost, or the font file failing to load:** the hero switches to the fallback (still image + glass skill chips) instead of a blank canvas. Tested in Task 11.
5. **Optional fields missing** (certification without `verifyUrl`, college project without a repo link, a project with no `stories`): no empty or `href="undefined"` links and no empty headings. Tested in Tasks 6 and 7.

---

## File Structure

```
package.json, tsconfig.json, vite.config.ts, vitest.config.ts, playwright.config.ts, index.html, .gitignore
content/            profile.json skills.json projects.json experience.json education.json agent-replay.json
public/resumes/     *.pdf (supplied by Naveen, phone-free)
public/hero-fallback.webp
scripts/            validate-content.ts  check-resumes.ts
src/main.ts                     entry: load content, mount sections, start hero
src/content/schema.ts           zod schemas + inferred types
src/content/validate.ts         validateContent(): errors, warnings, cross-file rules
src/content/phone.ts            PHONE_PATTERN, findPhone()
src/content/load.ts             typed content import (JSON → validated SiteContent)
src/content/vite-plugin.ts      contentValidationPlugin()
src/ui/dom.ts                   el() helper, safe text only
src/ui/glass.ts                 cursor specular light + tilt behaviour
src/ui/motion.ts                prefersReducedMotion(), onVisible()
src/styles/tokens.css global.css glass.css sections.css
src/sections/nav.ts resume-menu.ts case-study.ts blueprint.ts agentic.ts experience.ts earlier.ts skills-list.ts education.ts contact.ts
src/hero/layout.ts              layoutBubbles()
src/hero/tier.ts                selectTier(), probeFps()
src/hero/scene.ts               Three.js scene: glass name + bubbles
src/hero/fallback.ts            fallback hero (still + chips)
src/hero/hero.ts                mountHero(): tier → scene or fallback, tooltips, text overlay
tests/unit/*.test.ts  tests/e2e/*.spec.ts
.github/workflows/deploy.yml
```

---

## Stage 1: content-first site (deployable on its own)

### Task 1: Project scaffold

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `.gitignore`, `src/main.ts`, `src/styles/tokens.css`, `src/styles/global.css`, `tests/unit/smoke.test.ts`

**Interfaces:**
- Produces: npm scripts `dev`, `build` (`npm run check:resumes && tsc --noEmit && vite build`, with `check:resumes` added in Task 4), `test` (`vitest run`), `validate`, `check:resumes`, `e2e`; and CSS tokens `--font-display --font-serif --font-mono --bg --ink --muted --c-be --c-data --c-infra --c-fe --c-ai --c-warn --space-section`, with values from `full-site.html`.

- [ ] **Step 1:** `git init -b main` in `/home/naveen_gp/Desktop/portfolio`. Write `.gitignore` per Global Constraints.
- [ ] **Step 2:** Create the Vite vanilla-TS project files by hand (no template prompts). Install `vite typescript vitest jsdom zod three @types/three tsx @fontsource/space-grotesk @fontsource/instrument-serif @fontsource/jetbrains-mono`. Set `tsconfig` to `strict: true`, `noUncheckedIndexedAccess: true`, `resolveJsonModule: true`.
- [ ] **Step 3: Write the failing smoke test.** `tests/unit/smoke.test.ts` should read `src/styles/tokens.css` and assert it contains `--c-ai: #c79bff`.
- [ ] **Step 4:** Run `npx vitest run tests/unit/smoke.test.ts`. Expected: FAIL (file missing).
- [ ] **Step 5:** Write `tokens.css` and `global.css` (ambient light blobs, `body` font and background), and `index.html` with `<main id="app">`. Leave `main.ts` empty for now.
- [ ] **Step 6:** Run `npx vitest run && npx vite build`. Expected: PASS and `dist/index.html` exists.
- [ ] **Step 7:** Commit: `chore: scaffold Vite + TypeScript project`. Also commit `docs/` (spec + plan) here.

### Task 2: Content schemas and validation

**Files:**
- Create: `src/content/schema.ts`, `src/content/validate.ts`, `src/content/vite-plugin.ts`, `scripts/validate-content.ts`
- Test: `tests/unit/validate.test.ts`

**Interfaces:**
- Produces (types from `schema.ts`, all `z.infer`):
  - `Area { id: string; label: string; color: string }`
  - `Skill { name: string; area: string; level: 1|2|3|4|5; bubble: boolean; proof?: string }`
  - `Resume { label: string; file: string; blurb: string }`
  - `Profile { firstName: string; fullName: string; surname: string; eyebrow: string; oneLiner: string; availability: string; location: string; email: string; links: { github: string; linkedin: string }; resumes: Resume[]; theme: { lights: [string,string,string,string] } }`
  - `Story { tag: string; title: string; problem: string; decision: string; result: string }`
  - `Project { id: string; kind: 'featured'|'college'; title: string; tagline: string; summary: string; stack: string[]; stats: {value: string; label: string}[]; stories: Story[]; thinking?: { quote: string; decision: string }; blueprint?: { data: string[]; services: string[]; ui: string[]; hot: string }; links: { label: string; url: string }[] }`
  - `Experience { title: string; company: string; location: string; period: string; domain: string; highlights: { value: string; text: string }[] }`
  - `Education { degrees: { degree: string; school: string; years: string; grade: string }[]; certifications: { name: string; issuer: string; verifyUrl?: string }[]; leadership: string[] }`
  - `ReplayLine { kind: 'prompt'|'plan'|'tool'|'ok'|'review'; text: string }`
  - `AgentReplay { label: string; caption: string; heading: string; lead: string; lines: ReplayLine[]; chips: { title: string; text: string; url?: string }[] }`
  - `SiteContent { profile: Profile; areas: Area[]; skills: Skill[]; projects: Project[]; experience: Experience[]; education: Education; agentReplay: AgentReplay }`
- Produces (functions):
  - `validateContent(raw: Record<ContentFile, unknown>): { content: SiteContent | null; errors: string[]; warnings: string[] }`, where `ContentFile = 'profile.json'|'skills.json'|'projects.json'|'experience.json'|'education.json'|'agent-replay.json'`, and `skills.json` holds `{ areas, skills }`
  - `readContentDir(dir: string): Record<ContentFile, unknown>`. Throws `"<file> → (file): invalid JSON: <reason>"` on a parse error.
  - `contentValidationPlugin(dir = 'content'): Plugin`. Runs at `buildStart`: errors throw (fail the build), warnings go to `this.warn`.
- Rules (values from the spec):
  - colours match `^#[0-9a-fA-F]{6}$`
  - URLs start with `https://`
  - `Resume.file` matches `^resumes/[a-z0-9-]+\.pdf$`
  - area ids are unique
  - skill `area` must exist in `areas`
  - `level` is an integer 1–5
  - `proof` is required when `bubble` is true
  - `theme.lights` has exactly 4 entries
  - `blueprint.hot` must be in `blueprint.services`
  - more than 18 bubble skills is a warning: `skills.json → skills: 21 skills marked bubble, hero shows the top 18 by level`
  - no string field anywhere may contain a phone-like run (use `findPhone` from Task 4; until Task 4 lands, a local stub that returns `null` keeps this test pending via `it.todo`)

- [ ] **Step 1: Write failing tests** in `tests/unit/validate.test.ts`, using a `validFixture()` helper that returns a minimal valid raw object:
  - `accepts a minimal valid site`: errors `[]`, content not null
  - `rejects unknown area`: `skills[0].area = 'bakend'` gives an error equal to `skills.json → skills[0].area: "bakend" is not a defined area`
  - `rejects level 9`: the error contains `skills.json → skills[0].level`
  - `requires proof on bubbles`: the error contains `skills.json → skills[0].proof: required when bubble is true`
  - `rejects bad colour`: the error contains `skills.json → areas[0].color`
  - `rejects non-https link`: the error contains `profile.json → links.github`
  - `warns over 18 bubbles`: 21 bubble skills gives warnings of length 1, errors `[]`
  - `readContentDir reports invalid JSON with file name`: a temp dir with `skills.json` = `{` throws a message starting `skills.json → (file): invalid JSON`
- [ ] **Step 2:** Run `npx vitest run tests/unit/validate.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `schema.ts` and `validate.ts`. Map zod issues to `file → path: message` (path joined like `skills[13].area`). Cross-file rules run after per-file parsing. Implement `vite-plugin.ts`, and `scripts/validate-content.ts`, which prints errors and warnings and exits 1 on errors (run with `tsx`). Wire the plugin into `vite.config.ts` and the script into `npm run validate`.
- [ ] **Step 4:** Run `npx vitest run tests/unit/validate.test.ts`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: validate content JSON with zod at build time`.

### Task 3: Real content files

**Files:**
- Create: `content/profile.json`, `content/skills.json`, `content/projects.json`, `content/experience.json`, `content/education.json`, `content/agent-replay.json`, `src/content/load.ts`
- Test: `tests/unit/content.test.ts`

**Interfaces:**
- Consumes: `validateContent`, `readContentDir` (Task 2).
- Produces: `getContent(): SiteContent`. It statically imports the six JSON files (so Vite bundles them), runs `validateContent`, and throws if there are errors.

- [ ] **Step 1: Write the failing test** `content.test.ts › real content validates`: `validateContent(readContentDir('content'))` gives errors `[]`, warnings `[]`, a project with `kind: 'featured'` and id `parikshahub`, exactly 2 projects with `kind: 'college'`, and `agentReplay.label === 'Illustrative replay'`.
- [ ] **Step 2:** Run it. Expected: FAIL (no files).
- [ ] **Step 3:** Write the content, taken word-for-word from `full-site.html` (hero, the four stories + thinking card, experience highlights, the college cards, skill groups, certifications, replay lines, chips), with these fixed values:
  - `profile.firstName` = `"NAVEEN"`
  - `fullName` = `"Venkata Naveen Kumar Gollapalli"`
  - `surname` = `"Gollapalli"`
  - `availability` = `"Available from 25 Dec 2026"`
  - `resumes` = `[]` until Naveen supplies phone-free PDFs
  - `theme.lights` = `["#6d4dff","#00a3c8","#ff5fa2","#ffb84d"]`
  - `areas`: `backend #5fd4ff`, `data #4fe3a8`, `infra #ffc861`, `frontend #ff8fc0`, `agentic #c79bff`
  - 13 bubble skills with the levels and proofs in `full-site.html`; every other skill in its skill groups gets `bubble: false`
  - ParikshaHub links: `https://github.com/gphacker/parikshahub`, `https://drive.google.com/file/d/1025j7Sj31CyUh1M2mobaL9nMA2u3jRhg/view` and `https://github.com/gphacker/parikshahub/blob/main/docs/solution.md`
  - The "Spec → plan → build" chip URL is `https://github.com/gphacker/parikshahub/tree/main/docs/superpowers`
  - College project 1 links to `https://github.com/gphacker/AI-Based-Indentification-of-Inappropriate-Language`; crop yield has `links: []`
  - The hospital-cost project is **not** included (unconfirmed)
  - Certifications have no `verifyUrl` yet
- [ ] **Step 4:** Run `npx vitest run && npm run validate`. Expected: PASS, with `0 errors, 0 warnings` printed.
- [ ] **Step 5:** Commit: `feat: add portfolio content`.

### Task 4: Phone-number guard and résumé PDF checks

**Files:**
- Create: `src/content/phone.ts`, `scripts/check-resumes.ts`; modify `src/content/validate.ts` (use `findPhone`, replacing the Task 2 `it.todo` with a real test)
- Test: `tests/unit/resumes.test.ts`, `tests/unit/validate.test.ts`. Fixtures are generated in the test via `pdf-lib`; never commit real résumés to fixtures.

**Interfaces:**
- Produces:
  - `PHONE_PATTERN: RegExp`, matching `+91` followed by 10 digits with optional spaces or hyphens, and any run of 10 consecutive digits (optional single space or hyphen after the 5th digit)
  - `findPhone(text: string): string | null`
  - `checkResumes(profile: Profile, publicDir: string): Promise<string[]>`, which returns errors in the form `profile.json → resumes[i].file: "resumes/x.pdf" not found in public/` or `public/resumes/x.pdf: contains a phone number (+91 9…)` (the match is masked after 5 characters)
- `npm run check:resumes` runs the check (exit 1 on errors) and is part of `npm run build`.

- [ ] **Step 1: Write failing tests:**
  - `findPhone` catches `+91 98765 43210`, `+91-9876543210` and `9876543210`, and ignores `10K TPS`, `7.8M`, `2020 – 2024`, `CGPA 8.82` and `148/s`
  - `validateContent` with `profile.oneLiner = 'call +91 98765 43210'` gives an error containing `profile.json → oneLiner: looks like a phone number`
  - `checkResumes` with a generated PDF containing `+91 98765 43210` returns 1 error containing `contains a phone number`
  - a clean PDF returns `[]`
  - a missing file returns the `not found` error
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement with `pdfjs-dist` (legacy build, Node) to extract the text of every page.
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: block phone numbers in content and résumé PDFs`.

### Task 5: DOM helper, glass behaviour, nav, résumé menu, contact

**Files:**
- Create: `src/ui/dom.ts`, `src/ui/glass.ts`, `src/ui/motion.ts`, `src/styles/glass.css`, `src/styles/sections.css`, `src/sections/nav.ts`, `src/sections/resume-menu.ts`, `src/sections/contact.ts`; modify `src/main.ts`
- Test: `tests/unit/sections-shell.test.ts` (jsdom)

**Interfaces:**
- Produces:
  - `el<K extends keyof HTMLElementTagNameMap>(tag: K, props?: { class?: string; attrs?: Record<string,string>; text?: string }, children?: (Node|null|false)[]): HTMLElementTagNameMap[K]`. It sets text via `textContent` only and skips falsy children.
  - `renderResumeMenu(resumes: Resume[], placement: 'down'|'up'): HTMLElement | null`:
    - 0 entries → `null`
    - 1 entry → an `<a class="btn" download href="/resumes/…">Résumé</a>`
    - 2 or more → a button with `aria-expanded` and `aria-haspopup="menu"`; Escape and outside click close the menu; keyboard reachable
  - `renderNav(c: SiteContent): HTMLElement`, with links `#work #agents #experience #skills #contact`
  - `renderContact(c: SiteContent): HTMLElement`, section id `contact`
  - `attachGlass(root: ParentNode): void`, which sets the cursor light `--mx/--my` and a tilt on `.tilt` elements; tilt is disabled on `(hover: none)` and under reduced motion
  - `prefersReducedMotion(): boolean`
  - `onVisible(el: Element, cb: () => void, threshold = 0.4): void`

- [ ] **Step 1: Write failing tests:**
  - `el renders markup-looking text literally`: `el('p', {text: '<b>&</b>'}).innerHTML === '&lt;b&gt;&amp;&lt;/b&gt;'`
  - `resume menu: 0 → null; 1 → direct download link with download attr; 2 → button aria-expanded=false, click → true, Escape → false`
  - `contact shows mailto email, LinkedIn and GitHub`, and `findPhone(container.textContent)` is `null`
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement. Copy the glass, nav, résumé-menu and contact styles from `full-site.html` into `glass.css` and `sections.css`, using the tokens. `main.ts` mounts nav + contact from `getContent()` and calls `attachGlass(document)`.
- [ ] **Step 4:** Run `npx vitest run && npx vite build`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: glass shell, nav, résumé menu and contact`.

### Task 6: Case study, experience, earlier work (static)

**Files:**
- Create: `src/sections/case-study.ts`, `src/sections/experience.ts`, `src/sections/earlier.ts`; modify `src/main.ts`
- Test: `tests/unit/sections-work.test.ts`

**Interfaces:**
- Consumes: `el`, `SiteContent`.
- Produces:
  - `renderCaseStudy(p: Project, visual: HTMLElement | null): HTMLElement`, section id `work`, kicker 01. `visual` is the blueprint slot, filled in Task 12. Story cards use `<dl>` Problem/Decision/Result. The thinking card renders only if `p.thinking`.
  - `renderExperience(list: Experience[]): HTMLElement`, section id `experience`, kicker 03
  - `renderEarlier(projects: Project[]): HTMLElement`, section id `earlier`, kicker 04, which takes `kind === 'college'` projects only

- [ ] **Step 1: Write failing tests:**
  - the case study renders 4 story cards plus 1 thinking card from the real content
  - with `stories: []` and no `thinking`, it renders no `.story` elements and no empty heading
  - every `<a>` in each section has an `href` starting with `https://`
  - a college project with `links: []` renders no anchor
  - experience renders 6 highlights
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement with the styles from `full-site.html`.
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: case study, experience and earlier-work sections`.

### Task 7: Skills list and education

**Files:**
- Create: `src/sections/skills-list.ts`, `src/sections/education.ts`; modify `src/main.ts`
- Test: `tests/unit/sections-skills.test.ts`

**Interfaces:**
- Produces:
  - `renderSkillsList(areas: Area[], skills: Skill[]): HTMLElement`, section id `skills`, kicker 05. Groups every skill (bubble or not) under its area in `areas` order, with the area colour as a CSS variable.
  - `renderEducation(e: Education): HTMLElement`, section id `education`, kicker 06. A certification with `verifyUrl` becomes `<a href target=_blank rel="noopener">`; without one it is a `<div class="b">`.

- [ ] **Step 1: Write failing tests:**
  - adding `{name:'Go', area:'backend', level:3, bubble:false}` makes `Go` appear under the Backend group
  - an area with zero skills renders no group
  - a certification without `verifyUrl` renders no `<a>`; with a URL it renders an `<a>` with `rel="noopener"`
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: skills list and education sections`.

### Task 8: CI, deploy and smoke e2e

**Files:**
- Create: `.github/workflows/deploy.yml`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`; modify `src/main.ts`

**Interfaces:**
- The workflow runs on push to `main`: `npm ci` → `npm run validate` → `npx tsc --noEmit` → `npm test` → `npm run build` → `npx playwright install --with-deps chromium && npm run e2e` (against `vite preview`) → `actions/upload-pages-artifact` (`dist`) → `actions/deploy-pages`. Permissions: `pages: write`, `id-token: write`.

- [ ] **Step 1: Write the failing e2e test** `smoke.spec.ts`:
  - the page loads at `/`
  - the `h1` contains `Gollapalli`
  - sections `#work #agents #experience #skills #contact` exist
  - no console errors
  - screenshots are taken at 375, 768 and 1440 px wide (saved as artifacts, not asserted)
- [ ] **Step 2:** Run `npx vite build && npm run e2e`. Expected: FAIL (no hero `h1`, no `#agents`).
- [ ] **Step 3:** Add a temporary text-only hero (`h1` + one-liner from `profile`) and an `#agents` section showing the heading and lead from `agentReplay`, so stage 1 is complete.
- [ ] **Step 4:** Run `npm run e2e`. Expected: PASS.
- [ ] **Step 5:** Commit: `ci: build, test and deploy to GitHub Pages`.
- [ ] **Step 6: Stop and ask Naveen before pushing.** He creates the repo `gphacker.github.io`, sets Pages → Source → GitHub Actions, and confirms; then `git remote add origin` + `git push -u origin main`. Verify that `https://gphacker.github.io` serves the page. **Stage 1 deployed.**

## Stage 2: the hero

### Task 9: Bubble layout

**Files:**
- Create: `src/hero/layout.ts`
- Test: `tests/unit/layout.test.ts`

**Interfaces:**
- Produces:
  - `Rect { x: number; y: number; w: number; h: number }` in world units centred on the name
  - `BubbleSpec { name: string; color: string; proof: string; level: number; radius: number; x: number; y: number; z: number }`
  - `radiusForLevel(level: number): number` = `0.26 + level * 0.07`
  - `layoutBubbles(skills: Skill[], areas: Area[], opts: { aspect: number; cap: number; keepOut: Rect[] }): BubbleSpec[]`
- Behaviour:
  - Take bubble skills, sort by level descending then name, slice to `cap`.
  - Place them by golden-angle spiral on an ellipse scaled by `aspect`.
  - Relax for up to 200 iterations until no two bubbles overlap (gap ≥ 0.08) and none intersects `keepOut`.
  - Deterministic: no `Math.random`.

- [ ] **Step 1: Write failing tests:**
  - `caps to 18 keeping highest levels`
  - `cap 10 keeps top 10`
  - `no two bubbles overlap`: 18 skills including the name `Spring Cloud Gateway`, at aspect 16/9 **and** 375/812
  - `no bubble intersects keepOut` (same two aspects)
  - `deterministic`: two calls are deep-equal
  - `radius grows with level`
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: automatic non-overlapping bubble layout`.

### Task 10: Device tiers

**Files:**
- Create: `src/hero/tier.ts`
- Test: `tests/unit/tier.test.ts`

**Interfaces:**
- Produces:
  - `Tier = 'full'|'light'|'fallback'`
  - `selectTier(env: { webgl: boolean; width: number; cores: number; coarsePointer: boolean }): Tier`. No WebGL → `fallback`. Width < 900 or a coarse pointer or cores ≤ 4 → `light`. Otherwise `full`.
  - `downgrade(t: Tier): Tier`: `full → light → fallback`
  - `probeFps(frames?: number): Promise<number>` (rAF, default 40 frames)
  - `MIN_FPS = 40`
  - `TIER_CONFIG = { full: {cap:18, maxDpr:2, glassBubbles:true}, light: {cap:10, maxDpr:1.5, glassBubbles:false} } as const`

- [ ] **Step 1: Write failing tests** for each branch of `selectTier`, for `downgrade`, and for the `TIER_CONFIG` / `MIN_FPS` values.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: device tier selection for the hero`.

### Task 11: Hero scene, fallback and mount

**Files:**
- Create: `src/hero/scene.ts`, `src/hero/fallback.ts`, `src/hero/hero.ts`, `public/hero-fallback.webp`; modify `src/main.ts` (replace the Task 8 temporary hero)
- Test: `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes: `layoutBubbles`, `selectTier`, `probeFps`, `downgrade`, `TIER_CONFIG`, `MIN_FPS`, `prefersReducedMotion`, `renderResumeMenu`, `SiteContent`.
- Produces:
  - `createScene(canvas: HTMLCanvasElement, c: SiteContent, tier: 'full'|'light', onHover: (b: BubbleSpec | null, screen: { x: number; y: number }) => void): Promise<{ start(): void; stop(): void; dispose(): void; bubbleScreenPositions(): { name: string; x: number; y: number }[] }>`
    - glass `TextGeometry(c.profile.firstName)` (`MeshPhysicalMaterial` transmission), with the helvetiker bold typeface JSON from `three/examples/fonts` imported as a Vite asset URL
    - backdrop built from `profile.theme.lights`
    - bubbles are a glass shell (Light: an env-mapped `MeshStandardMaterial`, no transmission) plus a glowing core in the area colour
    - raycast hover, camera parallax, drift, and push away from the cursor; drift/parallax are off under reduced motion
    - rendering pauses when the hero is off-screen
    - the promise rejects if the font fails to load
  - `renderFallback(c: SiteContent): HTMLElement`: `hero-fallback.webp` plus glass chips (`<button>`) for bubble skills, each revealing its proof on focus/click
  - `mountHero(root: HTMLElement, c: SiteContent): Promise<void>`
    - renders the text overlay (eyebrow, `h1` with the surname in `<em>`, one-liner, availability, CTA, résumé menu via `renderResumeMenu`, area legend) and a visually-hidden `<ul>` of bubble skills with proofs
    - picks a tier and probes FPS, downgrading if < `MIN_FPS`
    - switches to the fallback on `webglcontextlost`, a rejected `createScene`, or an exception
    - on touch, tapping a bubble toggles its tooltip and tapping elsewhere closes it
    - exposes `window.__heroDebug = { bubbleScreenPositions }` only when `import.meta.env.MODE !== 'production'` or `?debug` is in the URL (used by e2e)

- [ ] **Step 1: Write failing e2e tests:**
  - `hero shows name and one-liner`
  - `with WebGL disabled the fallback chips are visible and include "Kafka"` (Chromium launched with `--disable-gpu --disable-webgl`)
  - `hovering the Kafka bubble shows "Event pipeline sustaining 10K TPS"` (move the mouse to the position from `__heroDebug`, with `?debug`)
  - `reduced motion: emulateMedia({ reducedMotion: 'reduce' }) gives no console errors and the name is visible`
- [ ] **Step 2:** Run `npx vite build && npm run e2e`. Expected: FAIL.
- [ ] **Step 3:** Implement. Make `public/hero-fallback.webp` once from a 1600×900 Playwright screenshot of the Full scene (under 120 KB).
- [ ] **Step 4:** Run `npm test && npm run e2e`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: glass name hero with skill bubbles and fallback`. Push (once the remote exists). **Stage 2 deployed.**

## Stage 3–4: case-study visual and agentic section

### Task 12: ParikshaHub blueprint (CSS 3D + SVG)

**Files:**
- Create: `src/sections/blueprint.ts`; modify `src/main.ts` (pass it to `renderCaseStudy`)
- Test: `tests/unit/blueprint.test.ts`

**Interfaces:**
- Produces `renderBlueprint(b: NonNullable<Project['blueprint']>): HTMLElement`:
  - three `.layer` planes (data/services/ui) with text from content
  - service nodes, with `b.hot` given `.node.hot`
  - an SVG path with cyan event dots and a pink duplicate dot ending at the hot node
  - pointer tilt
  - `role="img"` + `aria-label` built from the service names
  - under reduced motion, no `animateMotion` elements

- [ ] **Step 1: Write failing tests:**
  - 6 nodes for the real content, with exactly one `.hot` whose text is `payments`
  - the aria-label contains every service name
  - with reduced motion mocked to true, the result contains 0 `animateMotion` elements
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement with the CSS from `full-site.html`.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: ParikshaHub blueprint visual`.

### Task 13: Agent terminal (illustrative replay)

**Files:**
- Create: `src/sections/agentic.ts`; modify `src/main.ts` (replace the Task 8 placeholder)
- Test: `tests/unit/agentic.test.ts`

**Interfaces:**
- Produces `renderAgentic(r: AgentReplay): HTMLElement`, section id `agents`, kicker 02:
  - heading and lead
  - chips (an `<a>` only when `url` is set)
  - a tilted glass terminal whose title bar badge shows `r.label`, with one `.ln` per `ReplayLine` and class `c-<kind>`
  - the caption `r.caption` under it
  - lines reveal one by one when visible (`.play` via `onVisible`); under reduced motion all lines are visible immediately

- [ ] **Step 1: Write failing tests:**
  - the badge text equals `Illustrative replay`
  - the caption is rendered
  - the `.ln` count equals `r.lines.length`
  - an `ok` line has class `c-ok`
  - a chip without `url` has no `<a>`
  - under reduced motion the section has class `.play` immediately
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: agentic section with illustrative replay terminal`.

## Stage 5: polish

### Task 14: Fonts, CSP, meta, performance check

**Files:**
- Modify: `index.html`, `src/main.ts`, `src/styles/global.css`
- Create: `public/og.png`, `public/favicon.svg`
- Test: `tests/e2e/polish.spec.ts`

- [ ] **Step 1: Write failing e2e tests:**
  - `<meta http-equiv="Content-Security-Policy">` exists and contains `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, and no `unsafe-inline` in `script-src`
  - `og:title`, `og:image` and `description` meta tags exist
  - no request goes to `fonts.googleapis.com` or `unpkg.com`
  - keyboard: Tab from the top reaches the nav links, then the hero CTA
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Import the `@fontsource` CSS (latin; Space Grotesk 400/500/700, Instrument Serif 400 italic, JetBrains Mono 400/600). Add the CSP, meta tags, favicon and OG image (1200×630, made from the hero screenshot).
- [ ] **Step 4:** Run `npm run e2e`, then Lighthouse (mobile) against `vite preview`. Expected: performance ≥ 85, accessibility ≥ 95, LCP < 2.5 s, CLS < 0.1. Record the scores in the commit body.
- [ ] **Step 5:** Commit: `perf: self-hosted fonts, CSP, meta and Lighthouse pass`. Push.

---

## Waiting on Naveen (does not block tasks)

- Phone-free résumé PDFs (Backend and Full Stack now, Agentic later). Drop them into `public/resumes/` and add their entries to `profile.json`.
- Certification verify URLs (`education.json`).
- Confirm whether the hospital-cost project is his.
- Create the `gphacker.github.io` repo and enable Pages via Actions (Task 8 Step 6).
