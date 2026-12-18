# Light Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the dark 3D glass page at gphacker.github.io with the approved light, photo-led Gen AI + backend portfolio.

**Architecture:** One page, built in the browser from validated `content/*.json` as today. `src/main.ts` mounts one module per section into `#app`. The hero is a 2D canvas ("embedding space") plus a typing line. All motion and geometry rules live in small pure functions so they can be unit-tested; DOM modules only wire them up. Three.js, the glass UI and the old sections are deleted first, so every later task builds on a green, minimal shell.

**Tech Stack:** Vite 6, strict TypeScript, zod 3, Vitest 3 (+ jsdom), Playwright (Chromium), `@fontsource/plus-jakarta-sans` + `@fontsource/jetbrains-mono`.

**Spec:** `docs/superpowers/specs/2026-12-18-light-redesign-design.md`. Visual reference: `docs/superpowers/specs/2026-12-18-light-redesign/mockup.html`. Where the spec is silent, match the mockup. All copy, proof texts and links are in the spec (§5) and the mockup. Copy them exactly; the plan does not repeat them.

## Global Constraints

- CSP in `vite.config.ts` is unchanged: `default-src 'self'`, `img-src 'self' data:`, `style-src 'self'`, `script-src 'self'`.
  - No inline `<script>`, no `style="…"` attributes and no `setAttribute('style', …)`. Use `element.style.setProperty(...)` or classes.
  - No third-party request at runtime.
- The phone guard stays:
  - every string in every content file passes `findPhone` = null
  - résumé PDFs are checked unless `showsPhone: true`
  - `content/profile.json` keeps `resumes: [{ label: "Backend & Gen AI Engineer", file: "resumes/backend-genai.pdf", blurb: "Java/Spring Boot, Kafka, Python (FastAPI), RAG & LLMs, MCP, AWS", showsPhone: true }]`
- External links: `target="_blank" rel="noopener noreferrer"` via `externalLink()`. Email: `mailto:naveengollapalli100@gmail.com`.
- Text is set only via `textContent` (`el()`); never `innerHTML` with content.
- Container max-width `1120px`; tokens: paper `#f6f7fb`, card `#ffffff`, ink `#0e1630`, muted `#5b6479`, line `#e3e6ef`, indigo `#4f46e5`, teal `#0891b2`, band `#0f1b3d` → `#16245a`, radius `18px`.
- Fonts: Plus Jakarta Sans 500/700/800 and JetBrains Mono 400/600, self-hosted. No other families.
- `prefers-reduced-motion: reduce`:
  - no canvas entry or drift
  - static typing line (first phrase), no caret blink
  - no smooth scroll
- Widths that must not overflow or collide: 320, 375, 768, 1024, 1440, 1920.
- Employer mention limited to "Quick Thoughts Solutions", the title, the dates and the domain line.
- Node 18 locally. CI workflow `.github/workflows/deploy.yml` is unchanged.
- Commits follow `<type>: <description>`. Commit locally only; pushing waits for the owner.

## Review Focus

1. **Skill tiles at 320px with the longest labels** ("GitHub Copilot", "Spring Boot", "MCP servers"): labels must not overlap a neighbour. Pinned by the Task 7 e2e test `skill labels never overlap at 320px`.
2. **A tooltip on the last tile of a row near the right edge on a phone** must stay inside the viewport. Tapping another tile moves it; tapping outside closes it. Pinned by Task 7 e2e `tap tooltip stays on screen and closes outside`.
3. **Deep link `/#projects` on load, and anchor clicks:** the section heading must be visible below the fixed nav, not under it. Pinned by Task 3 e2e `anchored heading is not hidden under the nav`.
4. **Window resize or phone rotation while the canvas runs:** no errors, and clusters re-laid out inside the new size below the nav. Pinned by Task 5 unit `layoutPoints keeps every point inside the canvas below the nav for any size` and e2e `resizing keeps the page error-free`.
5. **Choosing a filter that hides tiles:** hidden tiles leave the tab order and the accessibility tree; switching back restores them; only one pill is pressed. Pinned by Task 8 unit `only the active pill is pressed and hidden tiles are hidden`.

---

## File structure

```
content/
  profile.json         (rewritten)  name, title, builds, portrait, about, email, links, resumes
  skills.json          (rewritten)  groups + skills {name, group, logo, proof}
  projects.json        (rewritten)  4 projects with categories, visual, links
  journey.json         (new)        timeline entries
  certifications.json  (new)        6 certificates
  sections.json        (new)        section eyebrows, headings, leads, filter labels, nav brand, hero hint
  experience.json, education.json, agent-replay.json   (deleted)
public/
  images/portrait.webp, images/about.webp   (from the spec folder's portrait.webp / about3.webp)
  logos/<slug>.svg (29 skill logos) + logos/LICENSES.md
  og.png (regenerated, Task 10)
src/
  main.ts                    mounts sections in order
  content/                   schema.ts, validate.ts, load.ts, read-dir.ts, vite-plugin.ts (updated)
  content/check-assets.ts    (new, node-only) logo and image files exist
  ui/dom.ts                  el, externalLink (kicker/emHeading removed)
  ui/section.ts              sectionShell()
  ui/motion.ts               prefersReducedMotion() (keep or replace existing)
  sections/nav.ts            nav + solid-on-scroll
  sections/hero.ts           hero markup
  sections/typing.ts         typing state machine + DOM driver
  hero/space-math.ts         pure canvas geometry
  hero/space.ts              canvas driver
  sections/about.ts, skills.ts, tooltip.ts, projects.ts, filter.ts, journey.ts, certifications.ts, contact.ts
  styles/tokens.css, base.css, sections.css
tests/unit/  content.test.ts, validate.test.ts, resumes.test.ts (kept, updated), fixtures/valid-content.ts,
             assets.test.ts, sections-*.test.ts, typing.test.ts, space-math.test.ts, filter.test.ts, tooltip.test.ts
tests/e2e/   smoke.spec.ts, polish.spec.ts (updated), layout.spec.ts, interactions.spec.ts (new)
```

---

### Task 1: Remove the 3D/glass site and stand up a light shell

**Files:**
- Delete:
  - `src/hero/*` and `scripts/make-typeface.ts`
  - `src/ui/glass.ts`, `src/styles/glass.css`, `src/styles/global.css`, `src/styles/sections.css`
  - `src/sections/*`
  - `public/hero-fallback.webp`
  - tests: `tests/unit/{layout,tier,tilt,fallback,agentic,blueprint,sections-shell,sections-skills,sections-work}.test.ts` and `tests/e2e/hero.spec.ts`
- Modify:
  - `package.json`: remove `three`, `@types/three`, `opentype.js`, `@types/opentype.js`, `@fontsource/space-grotesk` and `@fontsource/instrument-serif`; add `@fontsource/plus-jakarta-sans`
  - `src/main.ts`, `src/ui/dom.ts` (drop `kicker` and `emHeading`), `src/styles/tokens.css`, `index.html`, `tests/unit/smoke.test.ts`, `tests/e2e/smoke.spec.ts`, `tests/e2e/polish.spec.ts`
- Create: `src/styles/base.css`

**Interfaces:**
- Produces: CSS custom properties `--paper --card --ink --muted --line --indigo --teal --band --band-2 --max --r`, and the class `.wrap` (centred container, `max-width: var(--max)`, side padding `clamp(16px, 4vw, 32px)`).

- [ ] **Step 1: Write the failing tests.**
  - `tests/unit/smoke.test.ts` → `it('defines the light palette tokens')`. It reads `src/styles/tokens.css` and expects it to contain `--paper: #f6f7fb`, `--ink: #0e1630`, `--indigo: #4f46e5`, `--teal: #0891b2`, `--band: #0f1b3d`, `--max: 1120px`.
  - `tests/e2e/polish.spec.ts` font test: expect the loaded families to contain `'Plus Jakarta Sans'`.
  - Add `test('index.html carries the new title and a noscript fallback')`:
    - expect `page` title `Naveen Gollapalli — Backend & Gen AI Engineer`
    - `meta[name=theme-color]` content `#f6f7fb`
    - `og:title` matches `/Backend & Gen AI Engineer/`
    - `noscript` contains links to `https://github.com/gphacker` and `/resumes/backend-genai.pdf`
  - Change the Tab-order test to: Tab reaches nav "Skills" before the hero "View my work ↓". It stays red until Task 4.
- [ ] **Step 2: Run** `npx vitest run tests/unit/smoke.test.ts`. Expected: FAIL (old tokens).
- [ ] **Step 3: Delete the files listed, remove the packages, add the font.**
  - Run `npm uninstall three @types/three opentype.js @types/opentype.js @fontsource/space-grotesk @fontsource/instrument-serif && npm install @fontsource/plus-jakarta-sans`.
  - Rewrite `tokens.css` with the Global Constraints values.
  - `base.css`: reset, body font `'Plus Jakarta Sans'`, `html { scroll-behavior: smooth }` inside `@media (prefers-reduced-motion: no-preference)`, `.wrap`, focus ring `outline: 3px solid var(--indigo); outline-offset: 3px`.
  - `main.ts` imports the fonts (Plus Jakarta Sans latin 500/700/800, JetBrains Mono latin 400/600) and the CSS, and renders only `<header id="top"><h1>` with `profile.fullName` (temporary shell).
  - `index.html`:
    - title: "Naveen Gollapalli — Backend & Gen AI Engineer"
    - description: "Venkata Naveen Kumar Gollapalli: Backend & Gen AI engineer in Hyderabad. Local RAG with page citations, MCP and Claude Code, Java/Spring Boot and Kafka systems that stay correct."
    - `og:title` "Venkata Naveen Kumar Gollapalli — Backend & Gen AI Engineer"
    - `og:description` "RAG that cites its sources, and backends that stay correct."
    - theme-color `#f6f7fb`
    - remove `.ambient`
    - add `<noscript><p>Venkata Naveen Kumar Gollapalli · Backend &amp; Gen AI Engineer · <a href="https://github.com/gphacker">GitHub</a> · <a href="/resumes/backend-genai.pdf">Résumé</a></p></noscript>` inside `<main id="app">`
- [ ] **Step 4: Run** `npx tsc --noEmit && npm test && npm run build && npx playwright test tests/e2e/polish.spec.ts`.
  - Expected: all unit tests PASS. Polish passes except the Tab-order test.
  - `smoke.spec.ts` section list is reduced to `['top']` for now.
- [ ] **Step 5: Commit** `refactor: remove the 3D glass site, light tokens and shell`.

### Task 2: Content model, real content and assets

**Files:**
- Modify: `src/content/schema.ts`, `src/content/validate.ts`, `src/content/load.ts`, `src/content/read-dir.ts` (via `CONTENT_FILES`), `src/content/vite-plugin.ts`, `scripts/validate-content.ts`, `tests/unit/fixtures/valid-content.ts`, `tests/unit/validate.test.ts`, `tests/unit/content.test.ts`, `tests/unit/resumes.test.ts` (fixture field names only)
- Create: `src/content/check-assets.ts`, `tests/unit/assets.test.ts`, `content/journey.json`, `content/certifications.json`, `content/sections.json`, `public/images/portrait.webp`, `public/images/about.webp`, `public/logos/*.svg`, `public/logos/LICENSES.md`
- Delete: `content/experience.json`, `content/education.json`, `content/agent-replay.json`

**Interfaces:**
- Produces (in `schema.ts`):
  - `CONTENT_FILES = ['profile.json','skills.json','projects.json','journey.json','certifications.json','sections.json']`
  - `ProjectCategory = 'genai' | 'backend' | 'ml'`
  - `FilterId = 'featured' | 'all' | ProjectCategory`
  - `Profile`:
    - `fullName, surname, title, builds: string[]` (min 1)
    - `email, links {github, linkedin}, resumes: Resume[]`
    - `portrait {file, alt}`
    - `about {heading, paragraphs: string[], facts: {value,label}[], photo {file, alt, caption}}`
    - image `file` matches `^images/[a-z0-9-]+\.webp$`
  - `SkillGroup {id, label, blurb}`; `Skill {name, group, logo, proof}`, with `logo` matching `^[a-z0-9-]+$` (file `public/logos/<logo>.svg`)
  - `Project`:
    - `{id, title, summary, categories: ProjectCategory[] (min 1), featured: boolean, tags: string[], meta?: string, stack?: string[], stats?: {value,label}[], note?: string, visual: Visual, links: {label,url}[]}` (`links` may be empty)
    - `Visual = {kind:'citation-preview', doc, question, answer, cite, source} | {kind:'seat-grid'} | {kind:'regression-plot'} | {kind:'label-chips', labels: string[]}`
  - `JourneyEntry {badge (1–3 chars), period, title, org, place?, detail}`
  - `Certification {name, issuer, badge {label, color: hex}, verifyUrl?: https}`
  - `Sections`:
    - `nav {brand}`
    - `hero {hello, hint}`
    - `about {eyebrow}`
    - `skills {eyebrow, heading, lead}`
    - `projects {eyebrow, heading, lead, filters: {id: FilterId, label}[]}`
    - `journey {eyebrow, heading}`
    - `certifications {eyebrow, heading}`
    - `contact {eyebrow, heading, lead}`
  - `SiteContent { profile, groups, skills, projects, journey, certifications, sections }`
- Produces: `validateContent(raw): ValidationResult` (same shape as today, warnings may be empty); `getContent(): SiteContent`.
- Produces: `checkAssets(content: SiteContent, publicDir: string): string[]`. It returns error strings like `skills.json → skills[3].logo: public/logos/fastapi.svg is missing` and `profile.json → portrait.file: public/images/portrait.webp is missing`.

- [ ] **Step 1: Write the failing tests.**
  - Fixture rewrite: minimal valid objects for all six files.
  - `validate.test.ts`, keeping its `accepts a minimal valid site`, `rejects non-https link` and phone tests (move the phone case to `profile.json → builds[0]`). Add:
    - `rejects a skill whose group is not defined` → error `skills.json → skills[0].group: "genaii" is not a defined group`
    - `rejects a skill without proof` → error contains `skills.json → skills[0].proof`
    - `rejects an unknown project category` → error contains `projects.json → projects[0].categories[0]`
    - `rejects a filter id that is not featured, all or a category` → error contains `sections.json → projects.filters[0].id`
    - `rejects a phone number in a journey detail` → `journey.json → entries[0].detail: looks like a phone number`
    - `rejects duplicate group ids` → `skills.json → groups[1].id: "genai" is used twice`
  - `readContentDir` test: the six new file names.
  - `content.test.ts` (real content):
    - errors and warnings are empty
    - `content.projects.map(p => p.id)` equals `['local-doc-rag','parikshahub','inappropriate-language','crop-yield']`
    - `content.projects[0].featured === true` and `content.projects[1].featured === true`
    - `content.skills` has 29 entries and the 5 groups in spec order
    - `content.journey` has 5 entries with badges `['AI','QT','RE','JB','AK']`
    - `content.certifications.map(c => c.name)` equals the six names of spec §5.7, in order
    - résumé files equal `['resumes/backend-genai.pdf']`
    - `profile.builds` equals the 4 spec phrases
  - `assets.test.ts`:
    - `real content has every logo and image file` → `checkAssets(getContent(), 'public')` equals `[]`
    - `reports a missing logo` (temp dir, no logo) → the message above
- [ ] **Step 2: Run** `npx vitest run tests/unit/validate.test.ts tests/unit/content.test.ts tests/unit/assets.test.ts`. Expected: FAIL (old schemas, missing files).
- [ ] **Step 3: Implement the schemas, cross-file checks and `checkAssets`. Then write the content and assets.**
  - Cross-file checks in `validate.ts`: group ids unique, skill.group exists, filter ids valid.
  - `checkAssets` uses `existsSync`. Call it from `vite-plugin.ts` and `scripts/validate-content.ts` after a successful validation.
  - `checkPhones` keeps walking every string of every file.
  - Write all six JSON files with the copy from spec §5 and the mockup. Skill proofs come from the mockup's `.proof` texts; logo slugs are kebab-case of the name (`rag, langchain, ollama, llama, embeddings, chromadb, claude-code, mcp, github-copilot, python, fastapi, pydantic, java, spring-boot, typescript, grpc, pytest, kafka, postgresql, mongodb, redis, aws, docker, kubernetes, argo-cd, jenkins, prometheus, grafana, keycloak`).
  - Extract each skill's inline `<svg>` from the mockup into `public/logos/<slug>.svg`: add `xmlns="http://www.w3.org/2000/svg"` where missing and drop `width`/`height`.
  - Copy `docs/superpowers/specs/2026-12-18-light-redesign/portrait.webp` → `public/images/portrait.webp` and `about3.webp` → `public/images/about.webp`.
  - `LICENSES.md` lists Devicon (MIT), Simple Icons (CC0 1.0), and "drawn for this site" for rag, embeddings, chromadb and grpc.
  - Filters in `sections.json` are, in order: `featured` "Featured", `all` "All", `genai` "Gen AI", `backend` "Backend", `ml` "ML".
- [ ] **Step 4: Run** `npm run validate && npm run check:resumes && npx tsc --noEmit && npm test`. Expected: `0 errors, 0 warnings` and all PASS.
- [ ] **Step 5: Commit** `feat: content model for the light redesign, real content, logos and photos`.

### Task 3: Section shell and nav

**Files:**
- Create: `src/ui/section.ts`, `src/sections/nav.ts`, `src/styles/sections.css`, `tests/unit/sections-nav.test.ts`, `tests/e2e/layout.spec.ts`
- Modify: `src/main.ts`

**Interfaces:**
- Consumes: `SiteContent`, `el`, `externalLink`.
- Produces:
  - `sectionShell(id: string, head: { eyebrow: string; heading: string; lead?: string }, body: readonly Node[], opts?: { band?: boolean }): HTMLElement`. It returns `<section id class="section [band]" aria-labelledby="<id>-h"><div class="wrap"><header class="section-head">…<h2 id="<id>-h">`.
  - `renderNav(content: SiteContent): HTMLElement` (a `<nav id="nav" aria-label="Main">`).
  - `attachNavState(nav: HTMLElement, hero: HTMLElement): () => void`. It toggles class `solid` when the hero's bottom is ≤ 40% of its height in view (IntersectionObserver, threshold 0.4) and returns a cleanup function.
  - `resumeHref(content): string` = `'/' + profile.resumes[0].file`.

- [ ] **Step 1: Write the failing tests** (jsdom).
  - `renderNav has brand, five anchor links in order and a résumé link`:
    - link hrefs equal `['#about','#skills','#projects','#journey','#contact']`
    - the résumé link has href `/resumes/backend-genai.pdf`, `target=_blank`, `rel=noopener noreferrer`
  - `sectionShell labels the section by its heading and adds band class when asked`.
  - E2E `layout.spec.ts`: `anchored heading is not hidden under the nav`. Goto `/#projects`, wait for fonts; `#projects-h` top ≥ `#nav` bottom.
- [ ] **Step 2: Run** `npx vitest run tests/unit/sections-nav.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement.**
  - The nav links hide at `max-width: 760px`; brand and Résumé pill stay.
  - `section { scroll-margin-top: 80px }`.
  - `main.ts` mounts the nav and calls `attachNavState` once the hero exists (Task 4 wires the real hero; until then pass the temporary header).
- [ ] **Step 4: Run** `npm test && npm run build && npx playwright test tests/e2e/layout.spec.ts`. Expected: unit tests PASS. The e2e stays red until Task 8 renders `#projects`; note it in the ledger.
- [ ] **Step 5: Commit** `feat: section shell and light nav`.

### Task 4: Hero markup and typing line

**Files:**
- Create: `src/sections/hero.ts`, `src/sections/typing.ts`, `tests/unit/typing.test.ts`, `tests/unit/sections-hero.test.ts`
- Modify: `src/main.ts`, `src/styles/sections.css`

**Interfaces:**
- Produces:
  - `TypingState = { phrase: number; chars: number; deleting: boolean }`
  - `nextTyping(state: TypingState, phrases: readonly string[]): { state: TypingState; delayMs: number }`. Timing constants:
    - `TYPE_MS = 55`, `DELETE_MS = 28`, `HOLD_MS = 1800`, `GAP_MS = 300`
    - start state `{ phrase: 0, chars: phrases[0].length, deleting: true }` after an initial `HOLD_MS`, so the first phrase is present on load
  - `startTyping(target: HTMLElement, phrases: readonly string[], reduced: boolean): () => void`. When `reduced` it sets the first phrase and schedules nothing. Returns a stop function.
  - `renderHero(content: SiteContent): HTMLElement` (`<header class="hero" id="top">`). It contains `canvas#space[aria-hidden=true]`, the portrait `img` (`/images/portrait.webp`, width/height 560, `fetchpriority=high`), `.hello`, `h1` with `<em>` surname, `.role.title` with `<span class=amp>&</span>`, and `.build` holding the `aria-hidden` animated span `#typed` plus `.sr` sentence.
  - Buttons in order: `#projects` "View my work ↓" (primary), `#skills` "Skills ↓", GitHub ↗, Résumé ↓.
  - `.hint` (hidden by CSS unless `(hover: hover) and (pointer: fine)`).
- [ ] **Step 1: Write the failing tests.**
  - `typing.test.ts`:
    - `types forward one character per step at 55ms`
    - `holds 1800ms when a phrase is complete then starts deleting`
    - `deletes at 28ms and moves to the next phrase after a 300ms gap`
    - `wraps from the last phrase to the first`
    - `reduced motion shows the first phrase and schedules nothing` (fake timers: `vi.getTimerCount() === 0`)
  - `sections-hero.test.ts`:
    - `screen-reader sentence lists all four results` → `.sr` text equals `I build RAG systems that cite their sources, Kafka pipelines at 10K TPS, MCP servers my agents use, and refunds that apply exactly once.` Build it from `builds` as `I build ` + the phrases without trailing dots, joined `, ` with `and ` before the last + `.`
    - `buttons go to projects, skills, GitHub and the résumé in that order`
    - `the name keeps the surname in its own em`
- [ ] **Step 2: Run** `npx vitest run tests/unit/typing.test.ts tests/unit/sections-hero.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - CSS from the mockup's hero rules: `.build { min-height: 1.6em }`, and `3.2em` at `max-width: 420px`.
  - Caret blink animation is off under reduced motion.
  - `.hero .cta` is a 2×2 grid at `max-width: 520px`, max 340px wide, centred labels.
  - `main.ts` mounts the hero and calls `startTyping`.
- [ ] **Step 4: Run** `npm test && npm run build && npx playwright test tests/e2e/polish.spec.ts`. Expected: all PASS, including the Tab-order test.
- [ ] **Step 5: Commit** `feat: hero with title, typing line and skills button`.

### Task 5: Embedding-space canvas

**Files:**
- Create: `src/hero/space-math.ts`, `src/hero/space.ts`, `tests/unit/space-math.test.ts`, `tests/e2e/interactions.spec.ts`
- Modify: `src/main.ts`

**Interfaces:**
- Produces (pure, in `space-math.ts`):
  - `CLUSTERS: readonly Cluster[]`, where `Cluster = { label: string; color: string; x: number; y: number }`. Use the 8 entries from the mockup: RAG .13/.2, LLMs .08/.8, MCP .24/.9, Java .87/.2, Kafka .93/.8, Python .77/.9, embeddings .68/.06, vector search .32/.06, with the mockup colours.
  - `seeded(seed: number): () => number` (Park–Miller: `s = s * 16807 % 2147483647`).
  - `clusterCentre(c: Cluster, size: Size, top: number): Point`, with `y = top + c.y * (size.h - top)`, `x = c.x * size.w`.
  - `layoutPoints(size: Size, top: number, perCluster = 34, seed = 7): SpacePoint[]`. Each point has `{ k, hx, hy, sx, sy, phase }`, radius `sqrt(rnd) * min(w, h) * 0.09`, and `hx/hy` clamped to `[0, w] × [top, h]`.
  - `centreFade(p: Point, size: Size): number` = `clamp01(hypot((x - w/2)/(w*.36), (y - h*.52)/(h*.3)) - .55)`.
  - `labelY(centreY: number, lift: number, top: number): number`. Returns `centreY - lift`, unless that is `< top - 24`, in which case it returns `centreY + lift + 10`.
  - `nearest(points: readonly Point[], q: Point, k = 5): number[]` (indices, nearest first).
  - `queryLabel(q: Point, textWidth: number, size: Size, top: number): { x: number; y: number; align: 'left' | 'right' }`:
    - right of the cursor (`q.x + 12`) unless `q.x + 12 + textWidth > size.w - 12`; then `align: 'right'`, `x: q.x - 12`
    - `y = q.y - 10`, or `q.y + 20` when `q.y - 10 < top`
- Produces: `mountSpace(canvas: HTMLCanvasElement, nav: HTMLElement, reduced: boolean): () => void`.
  - DPR is capped at 2 and `top = nav.offsetHeight + 40`.
  - Resize is debounced 150ms.
  - The animation frame runs only while the canvas is intersecting and `document.visibilityState === 'visible'`.
  - The query effect only when `matchMedia('(hover: hover) and (pointer: fine)')` matches.
  - If `getContext('2d')` is null, it adds class `no-canvas` to the hero (CSS gives a soft gradient) and returns a no-op.
  - Drawing details (point radius 2.6, alpha 0.6, in-cluster links under 46px, query lines 1.4px, label fonts) follow the mockup script.
- [ ] **Step 1: Write the failing tests.**
  - `space-math.test.ts`:
    - `layoutPoints keeps every point inside the canvas below the nav for any size`. Sizes: 320×640, 390×844, 1024×768, 1920×1080, 1280×500; top: 104.
    - `layoutPoints is identical for the same seed`
    - `centreFade is 0 at the centre and 1 at the corners`
    - `labelY moves a label below its cluster when above would reach the nav` (`labelY(130, 60, 104) === 200`; `labelY(400, 60, 104) === 340`)
    - `nearest returns the five closest indices in order`
    - `queryLabel flips left near the right edge` (`queryLabel({x:1270,y:300}, 240, {w:1280,h:800}, 104)` → `{align:'right', x:1258, y:290}`)
    - `queryLabel drops below near the top` (`y` for `q.y = 110` is `130`)
  - `interactions.spec.ts`:
    - `resizing keeps the page error-free`: resize 1280→390→1024 with the mouse moved over the hero, then collect `pageerror` = []
    - `a canvas is drawn in the hero`: the canvas has non-zero width/height and at least one non-transparent pixel after 3s, read via `page.evaluate` with `getImageData`
- [ ] **Step 2: Run** `npx vitest run tests/unit/space-math.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `space-math.ts`, then `space.ts`, and wire it in `main.ts`.
- [ ] **Step 4: Run** `npm test && npm run build && npx playwright test tests/e2e/interactions.spec.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: embedding-space hero canvas`.

### Task 6: About

**Files:**
- Create: `src/sections/about.ts`, `tests/unit/sections-about.test.ts`
- Modify: `src/main.ts`, `src/styles/sections.css`

**Interfaces:**
- Produces: `renderAbout(content: SiteContent): HTMLElement` (section `#about`, not a band).
  - Photo `figure` with `img` `/images/about.webp` (width 560, height 802, `loading=lazy`, alt from content) and `figcaption`.
  - `h2` heading, paragraphs, `.facts` (3 items with value and label).
  - Jump links `#skills`, `#projects`, `#journey`, and Résumé.
- [ ] **Step 1: Write the failing test.**
  - `about shows the photo with its caption, three facts and four jump links`: caption text `Charminar, Hyderabad: home base`; jump hrefs `['#skills','#projects','#journey','/resumes/backend-genai.pdf']`.
  - Also assert that the section text has no `Available from`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/sections-about.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Two columns `minmax(0, 5fr) minmax(0, 7fr)`, stacking at `max-width: 860px`.
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: about section with Charminar photo`.

### Task 7: Skills rows and proof tooltips

**Files:**
- Create: `src/sections/skills.ts`, `src/sections/tooltip.ts`, `tests/unit/sections-skills.test.ts`, `tests/unit/tooltip.test.ts`
- Modify: `src/main.ts`, `src/styles/sections.css`, `tests/e2e/layout.spec.ts`, `tests/e2e/interactions.spec.ts`

**Interfaces:**
- Produces: `renderSkills(content: SiteContent): HTMLElement` (band `#skills`).
  - One `.srow` per group, in content order, with `h3` label and blurb.
  - Each skill is a `.ico` `button type=button` holding `img` (`/logos/<logo>.svg`, `alt=""`, width/height 40), the name `span`, and a `.proof` `[role=tooltip]` with id `proof-<logo>`. The button has `aria-describedby` pointing to it.
- Produces: `bestColumns(count: number, maxFit: number): number` (pure, in `skills.ts`). It returns the largest column count `c` with `c ≤ min(maxFit, count)` and either `c === count` or `count % c !== 1`. It never returns less than `min(count, 2)`.
- Produces: `attachTooltips(root: HTMLElement): () => void`.
  - At most one tile is `.open` at a time.
  - Click toggles; focus opens; Escape closes; a click outside any `.ico` closes.
  - After opening, the proof is shifted horizontally (`style.setProperty('--shift', px)`) so its box sits inside `[8, innerWidth - 8]`.
- [ ] **Step 1: Write the failing tests.**
  - `sections-skills.test.ts`:
    - `renders five groups in order with their skills`: group labels equal the spec's five; the first group's names equal `['RAG','LangChain','Ollama','Llama 3.2','Embeddings','ChromaDB']`
    - `Python and FastAPI are separate tiles`
    - `each tile is described by its proof`: for every `.ico`, `aria-describedby` resolves to an element whose text equals the skill's proof
    - `bestColumns avoids a lone last tile`: `bestColumns(8, 7) === 6`, `bestColumns(8, 9) === 8`, `bestColumns(6, 5) === 4`, `bestColumns(3, 9) === 3`, `bestColumns(4, 3) === 2`
  - `tooltip.test.ts`:
    - `clicking a tile opens it and closes the previous one`
    - `Escape closes the open tile`
    - `clicking outside closes it`
  - `layout.spec.ts`:
    - `skill labels never overlap at 320px`: at 320 and 375, the bounding boxes of the `.ico span` labels within each row do not intersect
    - `no row ends with a single orphan tile at 1024, 1440 and 1920`: for each `.icons` grid with more than one tile, the last visual row holds ≥ 2 tiles
  - `interactions.spec.ts`:
    - `tap tooltip stays on screen and closes outside`: viewport 375×812 with `hasTouch`; tap the last tile of the "Cloud & DevOps" row; its `.proof` box lies within `[0, 375]`; tap the `h2` → no `.ico.open`
    - `keyboard focus shows the proof`: Tab to the first `.ico`; `.proof` is visible
- [ ] **Step 2: Run** `npx vitest run tests/unit/sections-skills.test.ts tests/unit/tooltip.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Desktop tiles 86px wide, gap 8, label column 200px.
  - The icons grid is `grid-template-columns: repeat(var(--cols), 86px)`. A `ResizeObserver` on each `.icons` sets `--cols` to `bestColumns(count, floor((width + 8) / 94))`.
  - At `max-width: 640px`: the row stacks, and the icons grid becomes `repeat(4, minmax(0, 1fr))` with tiles 64px and labels at 11px (`overflow-wrap: anywhere`); `--cols` is ignored there.
- [ ] **Step 4: Run** `npm test && npm run build && npx playwright test tests/e2e/layout.spec.ts tests/e2e/interactions.spec.ts`. Expected: PASS, except the Task 3 deep-link test (until Task 8).
- [ ] **Step 5: Commit** `feat: skills rows with logos and proof tooltips`.

### Task 8: Projects with filters

**Files:**
- Create: `src/sections/projects.ts`, `src/sections/filter.ts`, `tests/unit/filter.test.ts`, `tests/unit/sections-projects.test.ts`
- Modify: `src/main.ts`, `src/styles/sections.css`, `tests/e2e/interactions.spec.ts`

**Interfaces:**
- Produces:
  - `matches(project: Project, filter: FilterId): boolean`. `featured` → `project.featured`; `all` → true; a category → `project.categories.includes(filter)`.
  - `renderProjects(content: SiteContent): HTMLElement` (section `#projects`). It contains the `.filters[role=group][aria-label="Filter projects"]` buttons with `aria-pressed`, and one `article.tile` per project with `data-id`. The first project gets class `lead`.
  - Visuals:
    - `citation-preview`: the doc header, question, answer with `<sup>` cite, and source line (mono)
    - `seat-grid`: 98 `i` cells, with every index `i % 9 === 4` filled
    - `regression-plot`: an SVG built with `createElementNS`, 7 green dots and a trend line as in the mockup
    - `label-chips`: one chip per label
  - All tiles are rendered visible before any filter runs.
  - `applyFilter(root: HTMLElement, projects: readonly Project[], filter: FilterId): void`. It sets `hidden` on non-matching tiles and `aria-pressed="true"` only on the chosen pill.
  - `attachFilters(root, projects, initial: FilterId = 'featured'): void`.
- [ ] **Step 1: Write the failing tests.**
  - `filter.test.ts`:
    - `featured shows local-doc-rag and parikshahub`
    - `all shows four`
    - `genai and backend show one each, ml shows both college projects` (ids `local-doc-rag`; `parikshahub`; `inappropriate-language`, `crop-yield`)
    - `only the active pill is pressed and hidden tiles are hidden` (jsdom, after `applyFilter(…, 'ml')` then `'all'`)
  - `sections-projects.test.ts`:
    - `lead tile shows the cited answer and both repo links`: links equal `https://github.com/gphacker/local-doc-rag` and `…#how-it-works`, all with `rel=noopener noreferrer`
    - `tiles render unfiltered when filters are never attached`: 4 visible
    - `ParikshaHub keeps its code, walkthrough and design write-up links`
    - `crop-yield renders without any link`
  - `interactions.spec.ts`: `filters show the right tiles`. Click "ML" → exactly 2 visible `article.tile`; click "All" → 4.
- [ ] **Step 2: Run** `npx vitest run tests/unit/filter.test.ts tests/unit/sections-projects.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - The lead tile spans the full grid width: 2 columns, preview left and text right, stacking at `max-width: 860px`.
  - The other three tiles share a grid: 3 columns from 1024px, 2 on tablets, 1 on phones.
  - The filter pill bar scrolls horizontally if needed on phones and never overflows the page.
  - `main.ts` calls `attachFilters` inside `try/catch`. On error it logs `console.warn` and leaves all tiles visible.
- [ ] **Step 4: Run** `npm test && npm run build && npx playwright test`. Expected: all e2e PASS, including the Task 3 deep-link test.
- [ ] **Step 5: Commit** `feat: project tiles with filters, local-doc-rag first`.

### Task 9: Journey, certifications, contact, footer

**Files:**
- Create: `src/sections/journey.ts`, `src/sections/certifications.ts`, `src/sections/contact.ts`, `tests/unit/sections-rest.test.ts`
- Modify: `src/main.ts`, `src/styles/sections.css`, `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces:
  - `renderJourney(content): HTMLElement` (band `#journey`; `ol.timeline`, with each `li` holding a `.badge`, a `.period`, an `h3` title, an `.org` line, an optional `small.place` on its own line, and a `p` detail)
  - `renderCertifications(content): HTMLElement` (`#certifications`). The badge colour is set with `style.setProperty('--badge', color)`. The name is a link only when `verifyUrl` is present.
  - `renderContact(content): HTMLElement` (band `#contact`, buttons: mailto email, LinkedIn, GitHub, Résumé)
  - `renderFooter(content): HTMLElement` (`© <year> Venkata Naveen Kumar Gollapalli`)
- [ ] **Step 1: Write the failing tests.**
  - `journey lists five entries newest first with places on their own line`: periods equal the spec's five; `small.place` text for JB and AK equals `Gurazala, Guntur, Andhra Pradesh`; the AK detail contains `School Pupil Leader (SPL)`
  - `certifications show all six cards in order and no link without a verify URL`
  - (Task 10 layout) certification cards: 3 per row at 1440, 2 at 768, 1 at 375
  - `contact links: mailto, LinkedIn, GitHub, résumé`: hrefs equal `mailto:naveengollapalli100@gmail.com`, `https://linkedin.com/in/naveengp`, `https://github.com/gphacker`, `/resumes/backend-genai.pdf`
  - `inline styles only carry custom properties`: render every section into one root; every `[style]` attribute holds only `--` custom properties
  - `the rendered page text has no phone number`: `findPhone(document.body.textContent) === null` after mounting all sections
  - `smoke.spec.ts` section list becomes `['top','about','skills','projects','journey','certifications','contact']`
- [ ] **Step 2: Run** `npx vitest run tests/unit/sections-rest.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Mount the sections in spec order in `main.ts`.
- [ ] **Step 4: Run** `npm test && npm run build && npx playwright test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: journey timeline, certifications, contact and footer`.

### Task 10: Responsive and accessibility sweep, social image, final checks

**Files:**
- Modify: `tests/e2e/smoke.spec.ts`, `tests/e2e/layout.spec.ts`, `public/og.png`, any CSS the checks expose
- Create: `scripts/make-og.ts` (Playwright screenshot of the built hero at 1200×630, written to `public/og.png`)

- [ ] **Step 1: Write the failing tests.**
  - `smoke.spec.ts`: `no horizontal overflow at <w>px` for `[320, 375, 768, 1024, 1440, 1920]`, each saving a full-page screenshot.
  - `layout.spec.ts`:
    - `the name fits its line`: the `h1` scrollWidth ≤ clientWidth at 320 and 1440
    - `hero buttons do not wrap unevenly`: at 1440 all four `.hero .cta a` share one `top`; at 375 they form two rows of two
    - `reduced motion keeps the typing line static`: with `reducedMotion: 'reduce'`, `#typed` text equals the first phrase after 3s
    - `the hero hint is hidden on touch`: with `hasTouch`/`isMobile`, `.hint` is not visible
    - `the résumé link serves a PDF`: `page.request.get('/resumes/backend-genai.pdf')` returns 200 with content type `application/pdf`
- [ ] **Step 2: Run** `npm run build && npx playwright test`. Fix only what fails, in CSS or the owning module, with the fix's test already in this list.
- [ ] **Step 3: Generate the social image.** Run `npx tsx scripts/make-og.ts` against `vite preview`. Check that `public/og.png` is 1200×630 (`python3 -c "from PIL import Image; print(Image.open('public/og.png').size)"` → `(1200, 630)`).
- [ ] **Step 4: Run the full gate:** `npm run validate && npm run check:resumes && npx tsc --noEmit && npm test && npm run build && npx playwright test`. Expected: all green. Then look at the saved screenshots at 320, 768 and 1440 against the mockup and note any visible gaps in the ledger.
- [ ] **Step 5: Commit** `test: responsive and accessibility sweep, new social image`.

---

## Rulings against the spec, decided while planning

- **Spec §7 visual kind `icon` → `regression-plot` (crop-yield) and `label-chips` (inappropriate language).** The mockup's ML tile is a small plot, not a logo; the owner later asked for every project, so the college tile is split in two.
- **Section headings, filter labels, nav brand and hero hint live in a new `content/sections.json`.** Spec §11 left this placement open; the spec requires all visible text to come from content JSON.
- **Certifications get their own `content/certifications.json`** (spec §11, builder's call).
- **`about3.webp` is published as `public/images/about.webp`**, the same photo under a plainer name.
