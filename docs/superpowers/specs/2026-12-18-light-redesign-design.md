# Light redesign of gphacker.github.io: design

**Date:** 2026-12-18
**Owner:** Venkata Naveen Kumar Gollapalli
**Status:** draft, awaiting the owner's approval
**Supersedes (for the live page):** [2026-12-06-glass-portfolio-design.md](2026-12-06-glass-portfolio-design.md). It stays as the record of the dark glass site.
**Visual reference (approved by the owner):** [`2026-12-18-light-redesign/mockup.html`](2026-12-18-light-redesign/mockup.html), with its two photos in the same folder. Open it in a browser. Where this document and the mockup disagree, this document wins. Where this document is silent, the mockup is the answer.

## 1. Intent

Naveen is moving into **Gen AI engineering roles**. The live site was positioned as "backend · agentic", and its layout has visible problems:
- a hero that is misaligned with the sections below it
- empty holes in rows and uneven spacing
- buttons that wrap on phones
- a terminal that gets cut off on phones
- headings that are too large

The redesign rebuilds the whole page as a **light, photo-led, recruiter-friendly portfolio**:
- **local-doc-rag** (his local RAG assistant) is the lead project.
- His backend record is the proof that he builds things that stay correct.

The owner pointed to https://shrinivassk.github.io/ as the kind of site he wants: light theme, round profile photo, about section with a photo, icon skills grid, filtered project tiles, vertical timeline. We borrow those **qualities**, not that site's code, text or look.

**Success:** a recruiter who lands on the page knows within five seconds:
- his name and title (Backend & Gen AI Engineer)
- one concrete result
- where his code is

Within thirty seconds they can scan his skills, open local-doc-rag on GitHub and download the résumé. Every section lines up on one grid at every width from 320px to 1920px.

## 2. Goals, non-goals, anti-goals

**Goals**
- Rebuild the page to match the mockup: light theme, alternating dark navy bands, one max-width grid.
- The hero is an "embedding space" canvas with:
  - a round portrait and the name
  - the title "Backend & Gen AI Engineer"
  - a typing "I build …" line
  - four buttons: View my work, Skills, GitHub, Résumé
- Put local-doc-rag first, with a short write-up and links to its GitHub repo. ParikshaHub gets the same treatment.
- Show skills as logo tiles in five labelled rows. Every tile reveals where he used that skill on hover, focus or tap.
- Show experience and education as one vertical timeline.
- Keep all text in `content/*.json`, validated at build time as today.
- Make the page much lighter than today by removing Three.js.

**Non-goals**
- No live demo or recording of local-doc-rag. The write-up plus GitHub link is enough, the same way ParikshaHub is handled today.
- No contact form, no backend and no analytics.
- No dark/light theme switch. The page is light, with dark bands as part of the design.
- No blog and no multiple pages.

**Anti-goals** (failure even if everything "works")
- **A phone number in the page text.** The number may appear **only** inside a résumé PDF whose entry has `showsPhone: true`. The build's phone guard stays on for all page content and all other résumés.
- **Client or employer details beyond a brief mention.** Allowed: "Quick Thoughts Solutions", the job title, the dates and the domain line (US tolling, FASTag payments). Not allowed: client names, internal system names or code.
- **A company-style site.** This is Naveen's personal portfolio. Lead with him and his own projects.
- **A copy of the reference site.** No copied text, assets, structure-specific styling or branding.
- **Layout that breaks at any width.** This means horizontal overflow, orphaned tiles, text that collides, or buttons that wrap unevenly at 320, 375, 768, 1024, 1440 or 1920px.

## 3. Constraints

- **Same repository, same tooling:**
  - Vite 6, strict TypeScript, Vitest, Playwright, zod content schemas
  - `npm run validate`, `npm run check:resumes`
  - GitHub Actions build → deploy to GitHub Pages at `https://gphacker.github.io/`
  - Node 18 locally. The CI workflow stays as it is.
- **Content Security Policy stays exactly as in `vite.config.ts`.** Everything is `'self'`, with images also allowing `data:`.
  - No third-party requests at runtime: no CDN fonts, no CDN logos, no Google Fonts.
  - No inline `<script>` and no `style="…"` attributes in HTML. Setting properties through `element.style` from TypeScript is fine.
  - The mockup's inline styles and inline scripts are mockup-only.
- **The phone guard stays** as built (`src/content/phone.ts`, `src/content/check-resumes.ts`, `showsPhone`). Any new text field in any content file must pass through the same validation that rejects phone numbers today.
- **The résumé** is one PDF, `public/resumes/backend-genai.pdf`. It is listed in `content/profile.json` with `showsPhone: true`. Every "Résumé" button links straight to it and opens in a new tab. The old résumé picker menu goes away.
- **External links** open in a new tab with `rel="noopener noreferrer"`. Email is a `mailto:` link.
- **Accessibility:**
  - semantic landmarks
  - visible focus states
  - every interactive thing reachable by keyboard
  - text contrast WCAG AA
  - `prefers-reduced-motion` respected (see §6.2 and §6.3)
- **Tests:** existing content, validation and résumé tests stay and keep passing. Tests for removed code are deleted with that code. New behaviour gets tests written first (TDD).

## 4. Approaches considered

1. **Rebuild the page inside the current project (chosen by the owner).**
   - Replace the sections, styles and hero with the light design. Draw the embedding space on a 2D canvas. Remove Three.js and the glass/3D code.
   - Keep the repo, content pipeline, validation, phone guard, CSP, tests and deploy.
   - Trade-off: page-structure tests and content schemas must be rewritten for the new sections.
2. **Re-skin the current site.**
   - Keep the current structure and 3D hero, and change colours and fonts.
   - Fastest, but it keeps the layout problems the owner wants gone. The 3D word-bubbles also don't express the chosen "embedding space" idea.
3. **Move to a new framework (e.g. Astro).**
   - Good for content sites, but it means redoing the build, tests, CSP and deploy for a one-page site, with nothing a visitor would see.

The owner chose **1** on 2026-12-18.

## 5. Page structure (decided with the owner through the mockup)

Top to bottom. "Band" means a full-width dark navy section (`#0f1b3d` → `#16245a`); other sections sit on the light paper background.

| # | Section | Background | Anchor |
|---|---------|-----------|--------|
| 1 | Nav (fixed) | transparent over the hero, solid white with blur after scrolling past ~60% of the hero | n/a |
| 2 | Hero | light, embedding-space canvas | `#top` |
| 3 | About | light | `#about` |
| 4 | Skills | **band** | `#skills` |
| 5 | Projects | light | `#projects` |
| 6 | Journey (experience & education timeline) | **band** | `#journey` |
| 7 | Certifications | light | `#certifications` |
| 8 | Contact | **band** | `#contact` |
| 9 | Footer | light | n/a |

Every section's content sits inside one centred container, **max-width 1120px**, with the same side padding at every width. That shared edge is what fixes today's misalignment.

### 5.1 Nav

- Brand "Naveen.Gollapalli", with the dot in indigo.
- Links: About, Skills, Projects, Journey, Contact.
- A dark pill "Résumé ↓" button.
- On phones (≤ 760px) only the brand and the Résumé pill show, as in the mockup. The hero buttons and the About jump buttons cover navigation there.
- Smooth scrolling to anchors, except under reduced motion. Anchored sections must not hide under the fixed nav (use `scroll-margin-top`).

### 5.2 Hero

The hero is centred and at least 100vh tall. Content, top to bottom:

1. **Round portrait** (`portrait.webp`, 560×560 source) with a white ring and a soft indigo glow.
2. "Hi, I'm" in small spaced capitals, indigo.
3. **Name (h1):** "Venkata Naveen Kumar **Gollapalli**". The surname has an indigo→teal gradient. On phones the name wraps to two lines, with the surname kept whole.
4. **Title:** "Backend **&** Gen AI Engineer". It is bold ink, with the ampersand in indigo. *(Owner's choice: option A of three.)*
5. **"I build …" line** that types one real result at a time (§6.3). The phrases, in order:
   - "RAG systems that cite their sources."
   - "Kafka pipelines at 10K TPS."
   - "MCP servers my agents use."
   - "refunds that apply exactly once."
6. **Buttons:** "View my work ↓" (primary, indigo, goes to `#projects`), "Skills ↓" (goes to `#skills`, *owner asked for this*), "GitHub ↗", "Résumé ↓".
   - Desktop: one row.
   - ≤ 520px: a 2×2 grid, max 340px wide, labels centred.
7. A small mono hint at the bottom, shown only on devices with a fine pointer: "move your cursor: it's a query vector, the lines go to its top-5 neighbours".

The technology list ("RAG · LLMs · MCP · Java …") is **not** in the hero any more. It lives in Skills, one click away.

### 5.3 About

- **Two columns:** the Charminar photo on the left (`about3.webp`, 560×802, a zoomed warm crop chosen by the owner) and the text on the right. They stack on phones.
- **Photo caption:** "Charminar, Hyderabad: home base".
- **Heading:** "I build backends that stay correct, and Gen AI that cites its sources."
- **Two paragraphs, as in the mockup:**
  - 2.5 years of Java/Spring Boot for tolling and payments
  - now local RAG with citations and refusals, measured on a 30-question set
  - spec-first work with Claude Code, sub-agents and MCP servers
- **Three facts:** "2.5 yrs · production backend", "88% · hit@5 on my RAG eval", "10K TPS · Kafka pipeline, load-tested".
- **Jump buttons:** Skills, Projects, Journey, Résumé ↓.
- **No availability or location line.** The owner removed "Available from 25 Dec 2026 · Hyderabad, India".

### 5.4 Skills (band)

- **Heading:** "What I build with". **Lead:** "Hover or tap any skill to see where I used it."
- **Five rows.** Each row has its label and one-line blurb on the left (≈200px column) and a wrapping grid of logo tiles on the right. The rows and their skills, in order:

| Row | Blurb | Skills (in order) |
|-----|-------|-------------------|
| Gen AI & LLMs | Retrieval, grounding and local models | RAG, LangChain, Ollama, Llama 3.2, Embeddings, ChromaDB |
| Agentic AI | How I build: spec-first, with agents | Claude Code, MCP servers, GitHub Copilot |
| Languages & frameworks | Python for AI, Java for production systems | Python, FastAPI, Pydantic, Java, Spring Boot, TypeScript, gRPC, pytest |
| Data & messaging | Events, storage and caching | Kafka, PostgreSQL, MongoDB, Redis |
| Cloud & DevOps | Ship it, scale it, watch it run | AWS, Docker, Kubernetes, Argo CD, Jenkins, Prometheus, Grafana, Keycloak |

- **Python and FastAPI are separate tiles** (owner's request).
- Each tile has the real logo, the name, and a **proof** line. Use the proof texts exactly as in the mockup, e.g. "RAG: local-doc-rag: page-cited answers over long PDFs, 88% hit@5".
- The proof shows as a tooltip-style bubble:
  - on hover and on keyboard focus (tiles are focusable)
  - on tap, on touch devices
  - it is dismissed by Escape, by tapping elsewhere, or by focusing another tile
  - screen readers get the proof as the tile's description
- **Tiles never leave an orphan alone on a last row** at desktop widths. Desktop tiles are 86px with an 8px gap. On phones the grid shows 4 tiles per row, 64px each. Long labels must not touch their neighbours at 320px.
- **Logos:**
  - Devicon (MIT) and Simple Icons (CC0) as **local SVG files** in the repo. Simple Icons are monochrome and get each brand's colour as their fill.
  - RAG, Embeddings, ChromaDB and gRPC use the custom SVGs drawn in the mockup.
  - Licences are noted in a short `LICENSES.md` or similar next to the logo files.

### 5.5 Projects

- **Heading:** "Things I built end to end". **Lead:** "Each one with its code, its numbers and the hard part."
- **Filter pills:** Featured · All · Gen AI · Backend · ML. Default: **Featured**.
- **Tile 1: local-doc-rag (lead, wide, tagged "Gen AI · Featured").**
  - **Preview card on the left**, drawn in HTML/CSS (not an image). It shows a sample question, a cited answer and its source:
    - Q: "What does Posting Disposition P mean?"
    - A: "Posted successfully or accepted" [2]
    - Source: "[2] NIOP_ICD_v2.0 p.33 · 6.7 Data Records"
    - These come from the project's own README demo.
  - **Text on the right:**
    - **Title:** "local-doc-rag: answers with page citations, fully local"
    - **Summary:** "Ask questions about long PDFs and get answers that cite the document and page. Runs on Ollama, so no data leaves the machine. When the answer isn't there, it says "Not found" instead of guessing."
    - **Stats:** "88% · hit@5, 30-question eval", "5 / 5 · unanswerable refused", "70 · pytest tests"
    - **Note:** "Built twice, hand-built and LangChain (LCEL), behind one interface, then measured both."
    - **Links:** "Code on GitHub ↗" → `https://github.com/gphacker/local-doc-rag`, and "How it works →" → `https://github.com/gphacker/local-doc-rag#how-it-works` (that heading exists in the README).
- **Tile 2: ParikshaHub (tagged "Backend").**
  - A seat-grid visual: 98 small cells with a regular sprinkling filled, drawn with CSS, decorative.
  - **Title:** "ParikshaHub: an exam platform that never double-charges".
  - **Text:** "6 event-driven services seat 9 lakh applicants across 450 centres in about 27 minutes with no overfill, and a fault-injection runner proves it."
  - **Links:** "Code on GitHub ↗" → `https://github.com/gphacker/parikshahub`, "Walkthrough ↗" → `https://drive.google.com/file/d/1025j7Sj31CyUh1M2mobaL9nMA2u3jRhg/view`, "Design write-up ↗" → `https://github.com/gphacker/parikshahub/blob/main/docs/solution.md` (kept from today's site).
- **All of today's projects stay** (owner, 2026-12-18: "dont miss, add all the project"). The two college projects are **separate tiles**, not the mockup's merged one. Their text comes from today's `content/projects.json`.
- **Tile 3: AI-based identification of inappropriate language (tagged "ML · College").**
  - **Visual:** three label chips, "hate speech", "inappropriate" and "appropriate", drawn with CSS, decorative.
  - **Text:** "Classifies user comments as hate speech, inappropriate or appropriate, with iterative testing to tune the model."
  - **Meta:** "ML · NLP · 5 months" · Keras, scikit-learn, Pandas.
  - **Link:** "Code on GitHub ↗" → `https://github.com/gphacker/AI-Based-Indentification-of-Inappropriate-Language`.
- **Tile 4: Crop yield prediction (tagged "ML · College").**
  - **Visual:** the mockup's small regression plot (dots and a trend line), decorative.
  - **Text:** "Compared KNN, logistic regression, decision trees and random forest, and refined the inputs with stakeholders."
  - **Meta:** "ML · Regression · 2 months" · scikit-learn, Python.
  - **No link:** it has no public repo.
- **Layout:** the lead tile spans the full width; tiles 2–4 sit in a grid below it (3 across on wide screens, 2 on tablets, 1 on phones).
- **Filter behaviour** (the mockup does not wire this up; see §8): a tile shows when its categories include the selected filter.
  - Featured = local-doc-rag and ParikshaHub
  - All = all four
  - Gen AI = local-doc-rag
  - Backend = ParikshaHub
  - ML = both college tiles
  - The pills are a real button group (`aria-pressed`) and hidden tiles are removed from the accessibility tree.
  - If the filter code fails to start or throws, all tiles stay visible. Tiles render unfiltered first, and the filter is added on top. This does **not** mean the page must work without JavaScript; see §7.1.

### 5.6 Journey (band)

- **Heading:** "Experience & education". One vertical timeline.
- **Each entry:** a round badge with two letters, the period, a title, an organisation line, an optional **place on its own second line**, and a detail line.
- **Newest first:**

| Badge | Period | Title | Organisation · place | Detail |
|-------|--------|-------|----------------------|--------|
| AI | Dec 2026 | Gen AI projects | local-doc-rag · ParikshaHub | Built a fully local RAG assistant and an event-driven exam platform, both public on GitHub. |
| QT | Jul 2024 – Dec 2026 | Junior Software Engineer | Quick Thoughts Solutions · Hyderabad | Java / Spring Boot microservices for US tolling and a FASTag payments platform: a 10K TPS Kafka pipeline, an exactly-once refund saga, gRPC services. |
| RE | 2020 – 2024 | B.Tech, CSE (Data Science) | Raghu Engineering College · CGPA 8.82 | President of the CSI Student Chapter: organised college and regional technical events. |
| JB | 2018 – 2020 | Intermediate, MPC | JayaBharathi Junior College / *Gurazala, Guntur, Andhra Pradesh* | Maths, Physics and Chemistry · 9.88 CGPA |
| AK | 2018 | SSC (Class 10) | Akshara English Medium School / *Gurazala, Guntur, Andhra Pradesh* | 9.80 CGPA · School Pupil Leader (SPL) |

The owner confirmed that SPL = School Pupil Leader and that the Intermediate 9.88 is a grade (CGPA). For SSC and Intermediate, the school is on line 1 and the place on line 2, as the owner asked.

### 5.7 Certifications

- **Heading:** "Learning on the record".
- **All six certifications from today's site** (owner, 2026-12-18), each a card with a small coloured badge, in this order:
  - AWS Academy Graduate, Amazon Web Services (see §8 for its link)
  - DSA using Python, Silver Medal, NPTEL
  - Java Full Stack, Wipro TalentNext
  - 4-star Problem Solving & Python, HackerRank
  - Database Management Systems, NPTEL
  - Data Science for Engineers, NPTEL
- **Layout:** 3 across on wide screens (two even rows), 2 on tablets, 1 on phones.

### 5.8 Contact (band) and footer

- **Contact:**
  - **Heading:** "Let's build something that cites its sources."
  - **Lead:** "Open to Gen AI and backend engineering roles. Email is the fastest way to reach me."
  - **Buttons:** "✉ naveengollapalli100@gmail.com" (`mailto:`), LinkedIn ↗ (`https://linkedin.com/in/naveengp`), GitHub ↗ (`https://github.com/gphacker`), Résumé ↓.
- **Footer:** "© {current year} Venkata Naveen Kumar Gollapalli".

## 6. Behaviour

### 6.1 Visual system

- **Colours:**
  - paper `#f6f7fb`, card `#ffffff`
  - ink `#0e1630`, muted `#5b6479`, line `#e3e6ef`
  - indigo `#4f46e5`, teal `#0891b2`
  - bands `#0f1b3d` → `#16245a`
  - The canvas cluster colours are in the mockup.
- **Shapes:** radius 18px for cards and tiles, pills for buttons and filters.
- **Type:**
  - **Plus Jakarta Sans** (500/700/800) for text and headings
  - **JetBrains Mono** (400/600) for the small technical bits (hint, canvas labels, preview card source line)
  - Both are self-hosted through `@fontsource`. Space Grotesk and Instrument Serif are removed.
  - *Builder's note:* the mockup named Plus Jakarta Sans but did not load it, so it rendered in a fallback font. The real build loads it; sizes may need a small retune to keep the same line breaks (the name on one line at ≥ 1200px, two lines on phones).
- **Heading sizes** use `clamp()` so phones never get giant headings.
- **Design tokens** live in one CSS file as custom properties.

### 6.2 Hero canvas ("embedding space")

- **Layout:**
  - Eight labelled clusters of points: RAG, LLMs, MCP, embeddings, vector search, Java, Kafka, Python.
  - Positions are fractions of the space **below the fixed nav**.
  - About 34 points per cluster, from a seeded random generator so the layout is the same on every load.
  - Points within one cluster are joined by faint lines when close.
- **Clear centre:** points and labels fade out toward the centre, so they never sit on the portrait, name or buttons.
- **Labels:** a cluster's label sits above it, or below it when above would reach the nav. *This fixes the "embeddings" label that collided with the nav in an earlier mockup.*
- **Entry:** points ease in from scattered positions over ~2.6s, then drift gently.
- **Query vector:**
  - With a fine pointer, the cursor acts as a query: lines go to its 5 nearest points, plus a mono label "query → top-5 · nearest: {cluster}".
  - The label flips left near the right edge and drops below near the top, so it is never cut off.
  - On touch devices there is no query effect and no hint.
- **Reduced motion:** points render at their final positions with no drift and no entry animation. The query effect still works on pointer move.
- **Performance:**
  - Device pixel ratio is capped at 2.
  - Drawing stops while the hero is off screen and while the tab is hidden.
  - Resize is debounced and re-lays out the points.
- **Accessibility:** the canvas is `aria-hidden`; it is decoration.
- **Failure:** if a 2D context is unavailable, the hero shows a static soft gradient and everything else works.

### 6.3 Typing line

- Types each phrase at ~55ms per character, holds ~1.8s, deletes at ~28ms per character, pauses 300ms, and moves to the next. A blinking caret follows the text.
- **No layout shift:** the line reserves its height (one line, or two at ≤ 420px), so the buttons below never move.
- **Screen readers** get one static sentence: "I build RAG systems that cite their sources, Kafka pipelines at 10K TPS, MCP servers my agents use, and refunds that apply exactly once." The animated text is `aria-hidden`.
- **Reduced motion:** shows the first phrase, static, with no caret blink.
- **Content:** the phrases come from content JSON.

### 6.4 Nav state

The nav is transparent at the top and solid after scrolling past ~60% of the viewport height. Use a scroll listener with passive handling, or an IntersectionObserver on the hero.

## 7. Content model

All visible text comes from `content/*.json`, validated by zod at build time, as today. Changes:

- **`profile.json`:**
  - Keep `fullName`, `surname`, `email`, `links`, `resumes` (unchanged, `showsPhone: true` stays).
  - Remove `firstName`, `eyebrow`, `oneLiner`, `availability`, `location`, `theme`.
  - Add `title` ("Backend & Gen AI Engineer") and `builds` (the four phrases).
  - Add `about`: heading, paragraphs, facts, and photo with file, alt and caption.
- **`skills.json`:** becomes `groups` (id, label, blurb) and `skills` (name, group, logo file, proof). `level`, `bubble` and area colours go away. Every skill must name an existing group and an existing logo file. Every skill has a proof.
- **`projects.json`:** each project has:
  - id, title, summary
  - `categories` (any of `genai`, `backend`, `ml`), `featured` flag, display tags
  - optional stats
  - optional note
  - links
  - a `visual` kind (`citation-preview`, `seat-grid`, `regression-plot`, `label-chips`). The citation preview's Q/A/source text lives in the JSON.
  - The old `stories`, `thinking` and `blueprint` fields go away with their sections.
- **`journey.json`** (new, replaces `experience.json` and the degree part of `education.json`): entries with badge, period, title, org, optional place, detail, in display order.
- **`certifications.json`** (new, or kept inside a slimmed `education.json`, builder's call): name, issuer, badge colour and label, optional https verify URL.
- **`agent-replay.json`** is removed with the old agentic section. The agentic story now lives in the Agentic AI skills row and the About text.

Validation keeps the existing rules (no empty text, https URLs, résumé file pattern) and the **phone check on every text field**. The phone check skips only résumé PDFs with `showsPhone`, as today.

### 7.1 Rendering (decided by Claude, not the owner)

The page keeps today's model: `index.html` holds the static metadata, and `src/main.ts` builds every section from the JSON in the browser. **No build-time pre-rendering.**
- Link previews come from the static Open Graph tags in `index.html`, so they don't need pre-rendered sections.
- Search engines run JavaScript.
- Pre-rendering would change how every module and test is written, for no visible gain.

`index.html` gains a short `<noscript>` line with the name, title, GitHub link and Résumé link, so a visitor without JavaScript still has somewhere to go.

## 8. Open items

1. **AWS certification link:** the mockup shows "Credly-verified ↗" but we have no URL. Until the owner gives one, the card shows no link (the `verifyUrl` field stays optional).
2. **Filter wiring** (§5.5): designed here, not shown in the mockup.
3. **Social preview image (`public/og.png`)** still shows the old dark design. Regenerate it as a 1200×630 crop of the new hero.

## 9. What changes in the code

- **Removed:**
  - `three`, `@types/three`, `opentype.js`, `@types/opentype.js`
  - `src/hero/*` (scene, layout, tier, fallback, hero-text, typeface)
  - `scripts/make-typeface.ts`
  - glass/tilt UI (`src/ui/glass.ts`, `src/styles/glass.css`)
  - the old sections: agentic, blueprint, case-study, earlier, resume-menu, skills-list, experience
  - `public/hero-fallback.webp`
  - the `.ambient` markup in `index.html`
  - their tests: `layout`, `tier`, `tilt`, `fallback`, `agentic`, `blueprint` unit tests and `hero.spec.ts`
- **Kept:** `src/content/*` (with updated schemas), `scripts/validate-content.ts`, `scripts/check-resumes.ts`, the CSP plugin, `src/ui/dom.ts` (the safe element builder), the deploy workflow, `robots.txt`, `sitemap.xml`, `favicon.svg`.
- **New:** one module per section, the hero canvas module, the typing module, the filter module, tokens and section CSS, the logo SVGs and the two photos (`portrait.webp`, `about3.webp` from the mockup folder) in `public/`.
- **`index.html` metadata:**
  - title: "Naveen Gollapalli — Backend & Gen AI Engineer"
  - description and Open Graph text: rewritten for Gen AI + backend
  - `theme-color`: light paper

## 10. Testing

TDD for new behaviour. At minimum:

- **Unit (Vitest + jsdom):**
  - content schemas, including the phone check on new fields and broken references (skill → group, skill → logo, unknown category)
  - section renderers produce the right headings, links (`rel`, `target`, `mailto`) and order
  - filter logic per pill, including `aria-pressed`
  - typing sequence order and the reduced-motion static state
  - canvas helpers: cluster placement below the nav, label above/below rule, query-label flip, centre fade
- **E2E (Playwright, Chromium, against the production build):**
  - every section renders, with anchors scrolling into view below the nav
  - the Skills hero button lands on `#skills`
  - the Résumé link returns the PDF
  - no horizontal overflow and no overlapping tile labels at **320, 375, 768, 1024, 1440, 1920px**
  - tooltip works by keyboard focus and by tap
  - project filters show the right tiles
  - reduced motion gives a static typing line
  - no console errors, and the CSP meta is present
  - the page text contains no phone number
- **Existing checks stay green:** `npm run validate`, `npm run check:resumes`, `tsc --noEmit`, `npm test`, `npm run e2e`, and the CI build.

## 11. Left to the builder

- Module and file names, how CSS is split, exact class names.
- Exact clamp values, breakpoints between the ones named above, and shadow and spacing details, matching the mockup by eye.
- Whether the nav uses a scroll listener or an IntersectionObserver.
- Whether certifications get their own file or stay in a slimmed `education.json`.
- How to regenerate `og.png`.
