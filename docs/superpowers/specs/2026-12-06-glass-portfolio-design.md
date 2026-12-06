# Glass 3D portfolio: design

Date: 2026-12-06
Owner: Venkata Naveen Kumar Gollapalli (GitHub: `gphacker`)
Status: **approved by Naveen, 2026-12-06** (with college ML projects added)

## 1. Intent

Naveen wants a personal portfolio site that gets him hired. The audience is **recruiters**, and through them, hiring engineers. The target roles are **Software Engineer / SDE** and **Agentic Developer**.

The site must show his projects, and it must itself show four qualities: **creativity, artistic sense, thinking skills and logical skills**. The look he asked for is **glass ("glassmorphism") that looks genuinely 3D**.

Timing: he is serving notice, with a last working day of **24 Dec 2026**. The site should be live before then, so scope is kept tight and finishable.

## 2. Goals, non-goals, anti-goals

**Goals**

- A recruiter who stays 30 seconds learns who he is, what he is strong at, sees his best project, and finds how to contact him and download the résumé that fits the role he is hired for.
- The 3D glass is real (refracting WebGL glass), and every 3D object **means something**: his name, his skills, his own system.
- His thinking is visible: each case study tells *problem → what I decided and why → result*.
- All content (skills, projects, experience, profile, background colours) is edited in JSON files, never in code. Adding a skill is one line.
- Hosted free on GitHub Pages and rebuilt automatically on every push.

**Non-goals**

- No backend, CMS, blog, analytics dashboard or contact form (contact is `mailto:` and links).
- No live running ParikshaHub demo: it needs Docker, so the walkthrough video and diagrams stand in for it.
- No light/dark theme switch. The site is one deliberate dark glass theme.

**Anti-goals** (failure even if it technically works)

- **Looking like his employer's website.** Company work must not dominate. The hero and main visuals come from Naveen himself and his own work. (He rejected a hero built from the company's toll pipeline.)
- Decorative 3D with no meaning (he rejected abstract knot/capsule shapes).
- Keyword-stuffing: dozens of skill bubbles crowding out the name.
- 3D that hides the content or makes the page slow or janky on a mid-range phone.
- Leaking employer or client details: no client names, no company code, no internal screenshots.

## 3. Constraints

- **Hosting:** GitHub Pages user site at `https://gphacker.github.io`, from a repository named `gphacker.github.io`. Deployed by GitHub Actions on push to `main`.
- **Static only:** everything is built ahead of time. No server.
- **Personal data on a public page:** show email (`naveengollapalli100@gmail.com`), LinkedIn (`linkedin.com/in/naveengp`), GitHub (`github.com/gphacker`) and location (Hyderabad, India). **Do not publish the phone number** (spam risk).
- **Confidentiality:** company work is described generically: no client or agency names, no code, no diagrams of company systems.
- **Performance targets** (mid-range phone, 4G): LCP < 2.5 s, CLS < 0.1, INP < 200 ms. JS for the first screen is ≤ 150 KB gzipped beyond Three.js core; Three.js is tree-shaken.
- **Accessibility:** WCAG AA contrast for all text; everything works by keyboard; `prefers-reduced-motion` turns off continuous animation; all 3D content is also available as plain text.

## 4. Approaches considered

| Approach | Trade-off |
| --- | --- |
| 1. Plain HTML/CSS/JS, no build step | Simplest; but a typo in a JSON file only shows up as a broken live page, and there is no type safety. |
| **2. Vite + TypeScript + Three.js, built by GitHub Actions (chosen)** | A build step validates every content file against a schema, so a bad edit stops the deploy instead of breaking the site. Three.js is tree-shaken. These are the same tools as his ParikshaHub web app. Downside: page text is rendered by JS, so search indexing is weaker, which is acceptable because recruiters mostly arrive by direct link. |
| 3. Astro with 3D islands | Best SEO and built-in content schemas; but adds a framework to learn, and the 3D/animation code must fit its model. |

**Naveen picked approach 2.**

## 5. Visual direction (decided with mockups)

Mockups from the session live in `.superpowers/brainstorm/69832-1796572785/content/`:

- `hero-skills.html`: the chosen hero (the reference for section 6.1).
- `visual-style-v2.html`: option **2 "Blueprint Depth"** (reference for the case study) and option **4 "Agent Terminal"** (reference for the agentic section).

The style across the site:

- Dark base (`#05060b` to `#0b0d18`) with soft coloured light behind the glass. Glass panels have backdrop blur, a thin bright edge, and a specular highlight that follows the cursor.
- Fonts: **Space Grotesk** (display and body), **Instrument Serif** italic (accent words, e.g. the surname), **JetBrains Mono** (labels, code, terminal). Self-hosted, `font-display: swap`.
- Motion clarifies meaning (events flowing, tool calls going out and back). It is never noise.

## 6. Page structure (one long page, top to bottom)

### 6.1 Hero: "Name in glass" with skill bubbles

- A WebGL scene: the word **NAVEEN** as a solid refracting glass sculpture in front of coloured light. It turns gently toward the cursor.
- **Skill bubbles** float around it. Each is a glass sphere with a glowing coloured core (colour = skill area) and the skill name as a label.
  - Bubble size comes from the skill's `level`.
  - Hover, or tap on touch screens, shows a glass tooltip with the skill name and a one-line **proof** of where he used it.
  - Bubbles drift gently and move out of the cursor's way.
  - A small legend of the skill areas and their colours sits at the top.
- Text over the scene:
  - eyebrow: "Software engineer · backend · agentic"
  - full name, with the surname in serif italic
  - one line: "I design systems that stay correct when things go wrong, and I build the AI agents that help me build them."
  - buttons: **See my work ↓** and **Résumé ▾**. Résumé opens a small glass menu with one entry per résumé (see section 6.8).
- An availability note, e.g. "Available from 25 Dec 2026", set in `profile.json`.

### 6.2 Case study: ParikshaHub (his own project), "Blueprint Depth" style

ParikshaHub is public at `github.com/gphacker/parikshahub`.

- It is an exam platform for a fictional recruitment board: 9 lakh applicants, 450 centres, 3 shifts and paper OMR sheets. Six services talk only through events and queues, and a scenario runner injects faults and checks invariants.
- **Hero visual:** a 3D isometric stack of glass layers (data → services → UI), with events (cyan dots) flowing between services. A duplicate payment callback (pink) reaches `payments` and is rejected. The mouse tilts the stack.
- **Story blocks**, each told as problem → decision → result:
  1. A fee is charged exactly once, even when the gateway times out and calls back twice, an hour late.
  2. 9 lakh applicants are allocated with no centre over capacity, accessibility needs always met, and a re-run gives identical output.
  3. Uploads resume after a break, and duplicate batches from two hubs don't double anything.
  4. "Where the brief contradicted itself": one or two decisions quoted from `docs/solution.md`, e.g. provisional vs final result. **This shows thinking skills.**
- **Proof links:** GitHub repo, walkthrough video (Google Drive), and the measured numbers from `docs/operations.md` (e.g. admit cards 75/s with 1 worker, 148/s with 4).

### 6.3 Agentic work: "Agent Terminal" style

- Headline: "I build backends, and the agents that help build them."
- A floating glass terminal, tilted in 3D, replays an agent working against a spec line by line: spec → plan → tool calls (repo search, scenario runner) → invariant checks passing → review sub-agent result.
- **Labelled "Illustrative replay" (Naveen's decision, 2026-12-06).** A visible label on the terminal and a caption under it say it is a dramatised replay modelled on how ParikshaHub was built: a spec and a plan, then implementation with Claude Code. It is not a recorded session.
  - The replay must stay consistent with what is public. Every step it shows (spec, plan, scenario runner, invariants) exists in the ParikshaHub repo.
  - It must not imply public MCP-server or skills repos.
- The replay script is a content file (`agent-replay.json`), so it can be changed without code. When Naveen later publishes real skills or MCP servers, the label can be dropped and real links added.
- Three glass chips, each with a one-line description:
  - **Spec → plan → build**: links to ParikshaHub's `docs/superpowers/` specs and plans
  - **Claude Code skills & sub-agents**: text only, no link for now
  - **MCP servers**: text only, no link for now, phrased as tooling he builds and uses at work, with no company detail

### 6.4 Experience (compact, deliberately low-key)

- One entry: **Junior Software Engineer**, Quick Thoughts Solutions Pvt. Ltd., Hyderabad, Jul 2024 – present. Domain: "a mobility and electronic-toll payments platform".
- Five or six one-line highlights in glass rows:
  - 10K TPS Kafka ingestion pipeline
  - exactly-once refund saga across 3 services
  - stopping duplicate charges across scaled pods
  - a 5 GB / 7.8 M-record file split in ~3.5 s
  - pricing rules shipped as config, not code
  - client demos to the US and the Middle East
- No diagrams, client names or code. Visually smaller than sections 6.2 and 6.3.

### 6.5 All skills

A plain, searchable (Ctrl+F friendly) list of every skill in `skills.json`, grouped by area, including the ones that are not bubbles.

### 6.6 Education and certifications

- B.Tech CSE (Data Science), Raghu Engineering College, 2020–2024, CGPA 8.82
- Certifications: Wipro TalentNext Java Full Stack, AWS Academy Graduate, NPTEL DSA (Silver Medal), HackerRank 4-star
- President, CSI Student Chapter
- **Builder's call, marked:** each certification is a glass badge. If it has a verify URL (`verifyUrl` in `education.json`, e.g. the AWS Academy Credly badge), the badge links to it; without one it is plain text. Naveen fills in the URLs.

**Out of scope for this version, noted for later:** a second personal project (ideally a public Claude Code skill or MCP server, which would also let the agentic section drop its "illustrative" label), and one or two short write-ups on how he thinks through problems.

### 6.7 Contact

- Email, LinkedIn, GitHub, and the résumé menu (section 6.8). A big glass "Say hi" card.
- No phone number, no form.

### 6.4a Earlier work: college ML projects (Naveen's decision, 2026-12-06)

A small section after Experience, visually lighter than the main case study. It has compact glass cards (title, one line, stack, link), and each card comes from `projects.json` with `"kind": "college"`.

- **AI-based identification of inappropriate language.** Classifies user comments as hate speech, inappropriate or appropriate. Keras, scikit-learn, Pandas, NumPy. Repo: `github.com/gphacker/AI-Based-Indentification-of-Inappropriate-Language`.
- **Crop yield prediction.** Compares KNN, logistic regression, decision trees and random forest. scikit-learn. No public repo is known, so the card has no link unless Naveen adds one.
- Optional third card, only if Naveen confirms it is his: `Estimation-and-Prediction-of-Hospitalization-and-Medical-Care-Costs` (Jupyter, 2023).

### 6.8 Résumés: several, one per role (Naveen's decision, 2026-12-06)

Naveen wants to offer **several résumés**, each pitched at a different role. The first three are:

| Label | File | Notes |
| --- | --- | --- |
| Java Backend Engineer | `resumes/naveen-gollapalli-backend.pdf` | From `Naveen_Gollapalli_Backend_Engineer.pdf` |
| Full Stack Engineer | `resumes/naveen-gollapalli-fullstack.pdf` | From `Naveen_Gollapalli_FullStack_Developer.pdf` |
| Agentic Developer | `resumes/naveen-gollapalli-agentic.pdf` | **Does not exist yet.** Naveen provides it. |

- The list lives in `profile.json`, with one entry per résumé: `{ "label", "file", "blurb" }`. The blurb is a one-line "best for…".
  - Adding or removing a résumé is a one-line edit plus dropping the PDF into `public/resumes/`.
  - The hero and contact menus build themselves from this list.
  - With only one entry, the button downloads it directly and shows no menu.
- **Build checks (builder's call, marked).** These guard against the phone-number leak raised in review:
  - The build fails if a listed PDF is missing.
  - The build extracts each PDF's text and fails if it contains a phone number (a pattern such as `+91` followed by 10 digits, or any 10-digit run), with a message naming the file.
  - Naveen supplies phone-free PDFs. The build never edits them.
- Until the agentic résumé exists, it is simply left out of `profile.json`, so the site can go live with two.

**Old sites:** Naveen will delete `gphacker/portfolio`, `gphacker/naveengp` and `gphacker/naveen-gp` himself. No redirects are planned.

## 7. Content files (the editable part)

All content lives in `content/` as JSON.

| File | Holds |
| --- | --- |
| `profile.json` | Name, headline, one-liner, availability text, links, the `resumes` list (section 6.8), and a `theme` block with the background light colours (4 colours) |
| `skills.json` | Skill `areas` (id, label, colour) and the `skills` list |
| `projects.json` | Case studies: title, summary, story blocks, links, numbers |
| `experience.json` | Roles and one-line highlights |
| `agent-replay.json` | The terminal replay lines (kind: prompt / plan / tool / ok / review, plus text) |
| `education.json` | Education and certifications |

A skill entry looks like this:

```json
{ "name": "Kafka", "area": "data", "level": 5, "bubble": true, "proof": "Event pipeline sustaining 10K TPS" }
```

- `level` is 1–5 and sets the bubble size. `bubble` decides hero vs list-only. `proof` is required when `bubble` is true.
- **Positions are never hand-typed.** A layout routine places bubbles around the name without overlapping and keeps clear of the name and the hero text.
- **Bubble cap: 18.** If more skills are marked `bubble: true`, the hero shows the 18 highest-`level` ones, and the build prints a warning (not an error).
- Adding a new area means adding one line to `areas`. The legend and colours follow automatically.
- **Validation at build time** (schema library, e.g. zod): unknown area, level outside 1–5, missing name, a missing `proof` on a bubble, a bad colour, or broken JSON all **fail the build** with a message naming the file, the entry and the field, e.g. `skills.json → skills[13].area: "bakend" is not a defined area`. A failed build never deploys, so the live site stays as it was.
- Naveen can edit these files directly on github.com. A push triggers build → validate → deploy in about a minute.

The first contents of these files come from his newest résumés (`Naveen_Gollapalli_Backend_Engineer.pdf`, `Naveen_Gollapalli_FullStack_Developer.pdf`): 2.5 years of experience, title "Junior Software Engineer". **Ignore `resumedevi_k.pdf`**: it belongs to someone else.

## 8. Behaviour on weaker devices and reduced motion

- **Device tiers (builder's call, marked).** Recruiters often open links on a phone, so phones get a live 3D hero, not a still image. The tiers are chosen at load from screen size, `devicePixelRatio`, `navigator.hardwareConcurrency` and a short first-frames FPS probe, which drops a tier if frames are slow:
  - **Full (desktop):** refracting glass name and refracting glass bubbles.
  - **Light (phones and tablets):** the name keeps real transmission glass at a capped pixel ratio of 1.5. Bubbles use a cheap glass look (environment-mapped / fresnel shader, no transmission pass) and the cap drops to 10 bubbles.
  - **Fallback:** no WebGL, or the FPS probe still fails on Light. The hero shows a pre-rendered still image of the glass name and bubbles, with skills as glass chips. The site is fully usable.
- **`prefers-reduced-motion`:** no drifting, no auto-rotation, no flowing events. The terminal shows all lines at once. Hover tooltips still work.
- **Touch:** tap a bubble to show its proof, and tap elsewhere to close. Tilt effects are disabled.
- Sections 6.2 and 6.3 use CSS 3D + SVG, not WebGL, so only the hero carries a WebGL cost. Their animations start when scrolled into view (IntersectionObserver), and the hero's render loop pauses when it is off-screen.

## 9. Engineering decisions already made

- Vite + TypeScript (strict) + Three.js (`MeshPhysicalMaterial` transmission for glass, `TextGeometry` for the name). Plain DOM/CSS for non-3D sections; no UI framework.
- GitHub Actions workflow: install → validate content → type-check → test → build → deploy to Pages.
- Tests:
  - unit tests for content validation and the bubble layout (no overlaps, cap respected)
  - a Playwright smoke test that the page loads, the hero text is visible, and the fallback works with WebGL disabled
  - screenshots at 375, 768 and 1440 px
- Production CSP: no inline scripts, fonts and assets self-hosted. Repo `.gitignore` includes `.superpowers/`, `node_modules/` and `dist/`.

## 9a. Delivery order (builder's call, marked)

The site must be live before 24 Dec 2026, so it ships content-first and gains 3D in stages. Every stage is deployable.

1. Repo, CI, content schemas and validation, and all sections as plain glass HTML/CSS with real content, plus the résumé menu and contact. **Deploy.** This is a usable portfolio on its own.
2. The hero: glass name, skill bubbles, device tiers and the fallback still. **Deploy.**
3. The ParikshaHub blueprint (6.2), built in CSS 3D + SVG as in the mockup, not WebGL.
4. The Agent Terminal (6.3), in CSS 3D as in the mockup.
5. Polish: screenshots, Lighthouse pass, OG image.

If time runs short, cut from the bottom: stage 5 first, then simplify stage 4 to a flat glass terminal. Stages 1 and 2 are not cut.

## 10. Left to the builder

- Exact bubble layout algorithm, physics feel, easing and colours (within the direction in section 5).
- Exact copy wording for the story blocks, drawn from ParikshaHub's `README.md`, `docs/solution.md` and `docs/operations.md`.
- Section navigation (sticky glass nav or none), scroll transitions between sections, and favicon/OG image.
- File and folder layout of the source code.
