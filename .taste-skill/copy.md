# Red X — copy deck (single source for all routes)

Voice: first person, plain statements, real names and numbers from the brief and the
GitHub API. British-adjacent neutral English. Curly apostrophes, en dashes for ranges
(2021–2023), tabular figures where years line up. No em-dash habit (max one per page).
No stock verbs. No invented proof: every number below is from the old site, the repo
data, or the showreel itself.

## Argument (claims → sections)

| # | Claim (one line) | Proof (the exhibit) | Section |
| --- | --- | --- | --- |
| 1 | This is Red X, a self-taught developer in Kano, Nigeria. | his own portrait / showreel film, full-bleed | `Hero: navigation on the midline` |
| 2 | The work exists: two languages, a GUI framework, ML, AI products, Django platforms. | work index — the names are the link, sticky preview shows the real products | `Work: big names, fixed preview` |
| 3 | He builds foundations (languages, frameworks) and applies them to Nigerian problems. | drop-cap biography + the record (dated rows) | `About: portrait as drop cap` |
| 4 | One person, reachable now, open for work. | one prompt + EmailJS form; detail rows | `Contact: one field, nothing else` |

Order = argument order. Sections deleted (unverifiable or no claim): skill
progress-bars in %, three icon trait-cards, Google Maps iframe, ProofOfWork dead code.

---

## Route `/` (home)

### Hero — `navigation on the midline`

- h1 (rail): **Red X, developer**
  - 16 chars. Desktop 40px on ≥1000px of measure ≈ 55 chars/line → one line.
    Phone 28px ≈ 25 chars/line → one line. Safe at every width.
- Supporting sentence (right side of rail, 18px, max 44ch ≈ two lines):
  **Self-taught in Kano, Nigeria, building languages, frameworks and AI products for real users.**
  (14 words, 79 chars; wraps to 2 lines at 44ch.)
- Rail links (15px): About · Projects. Rail action (small solid paper button): **Contact**
- Media: his own showreel `video.mp4`, muted, looping, playsInline, poster =
  `lovable-uploads/1766123006642.jpeg` (the 1440² portrait). If the film is light behind
  the rail, the rail alone gets a 35% dark scrim. Beneath: a second full-bleed detail of
  the same subject — the suit portrait (`lovable-uploads/bc4d34a4…png`, dimmed with
  `brightness(0.85) contrast(1.05)` per the photo treatment).
- No headline block, nothing in top/bottom bands, no badge, no scroll cue.

### Work — `big names, fixed preview`

- Heading (h2, two words, 28px): **The work**
- Rows (name / discipline / year) — the eight with real live screenshots:
  1. Nizam — Language — 2026 (mantiqz repo, GitHub API 2026-07)
  2. Mantiq — Language — 2026 (mantiqz repo)
  3. Pythra — GUI framework — 2024 (pythra-0.0.1 repo, GitHub API)
  4. FarmWisely — AI for farmers — (no public repo → no year, not invented)
  5. Ask My Data — AI for your notes — (no public repo → no year)
  6. Courier Dashboard — Django platform — 2025
  7. Finntech Payouts — Django platform — 2025
  8. InquisiSTEM — AI teacher trainer — 2025 (ai-inquisi repo, GitHub API)
- Closing link line: **All sixteen projects** (text link, accent) → `/projects`

### About — `portrait as drop cap`

No heading (blueprint). The portrait floats at the paragraph's start like a drop
capital; the paragraph is 58 words at clamp(24px, 2.5vw, 38px).

> **Ahmad Muhammad Bashir** taught himself software in Kano, Nigeria, and kept at it
> until the programs had users. He writes Nizam and Mantiq, two programming languages
> that compile to native code, and Pythra, a GUI framework that brings Flutter's model
> to Python. His AI products advise farmers, predict exam odds and answer from
> private notes.

Second paragraph (soft ink, same size, follows after a blank line — 34 words):

> He studied computer software engineering from 2021 to 2023, ran WooCommerce builds
> for the apparel brand Teesical, and ships Django platforms end to end. Since 2024
> that same rigour is pointed at AI.

Facts rail (columns 1–2, 14px, top-aligned): Based in — Kano, Nigeria ·
At it since — 2021 · Reach — ambashir02@gmail.com

### Contact close — `one field` adapted (the field itself lives on /contact)

Prompt (two lines, 24–28px, medium): line 1 soft ink, line 2 full ink.

> The work explains itself.
> **One message is enough.**

Action (solid, accent red, the one name used everywhere for the primary action):
**Start a project** → `/contact`

Detail rows (label 14px above value): Email — ambashir02@gmail.com ·
Phone — Available by email request · Based in — Kano, Nigeria

### Footer (shared on all routes)

Full-width wordmark in red (his showreel prints it like this): **RED X**
Small line (13px): © 2026 Ahmad Muhammad Bashir, Kano
Link columns: Projects · About · Contact · GitHub · LinkedIn · X

---

## Route `/projects`

- h1: **Projects** (revised from "Sixteen projects": survives one-line at 390px)
- Supporting line (21 words):
  **Every build from 2022 to now: languages, frameworks, ML, Django platforms, AI tools
  and landing pages. Three have no live link yet.**
- Filters preserved exactly: All / Python / React / E-commerce / PHP / Mobile / Gaming / Fintech
- 16 rows (name / discipline / year / description / technologies), all titles and
  descriptions verbatim from the old data. Row link label: **Open project** where a link
  exists; no link and no image where `link: '#'`.
- WAEC Insights link → `https://github.com/itsredx/waac-insights` (the onrender deploy
  is dead; flagged for the client to confirm).
- The three linkless rows (kept, flagged): E-commerce Analytics Tool · Content
  Management System · Mobile App for Task Management.
- Screenshots only where a real one was captured: mantiq README shots, Pythra,
  FarmWisely, Ask My Data, Courier, Finntech, Ramadan Room, HETAN, Greenland Agrotech,
  Clip-path generator, InquisiSTEM (showreel frame). No fake previews for the rest.

---

## Route `/about`

- h1 (label, one word): **About** — shown as a small tracked label; the drop-cap
  biography carries the section.
- Biography: same two paragraphs as home.
- Facts rail + **Get my resume** (real Google Drive link from the old site).
- Showreel block — heading (h2, two words): **The showreel**
  - `video.mp4`, muted default (user may unmute), controls, poster frame, 16:10.
  - Caption (13px): Him, his frameworks and his products, filmed in Kano.
- The record — heading (h2): **The journey** — dated rows, years verbatim from old site:
  - **2021–2023 — Computer software engineering**: Three years of formal study while
    the side projects started arriving: Python scripts, first Django apps, first deploys.
  - **2023–2024 — Pythra**: Created a Python GUI framework inspired by Flutter,
    bringing a modern, responsive experience to Python developers.
  - **2023–2024 — Teesical**: Custom WooCommerce work for the apparel brand:
    inventory management and order processing, in production.
  - **2024 – now — AI and data tools**: The current run: FarmWisely's farm advice,
    WAEC Insights' exam models, Ask My Data and the InquisiSTEM build.
- Close: same Contact close as home.

---

## Route `/contact`

- Prompt (two lines, 24–28px): line 1 soft ink, line 2 full ink.

  > Freelance and collaborations, open.
  > **Tell me what you want to make.**

- The retained EmailJS form, restyled only: labels **Your name / Your email / Subject /
  Your message**; Subject options exactly Project Inquiry / Job Opportunity /
  Collaboration / Other; submit **Send message** (accent fill, dark ink; while
  sending: **Sending…**, no pulse animation).
- Field treatment: lightest-tone fill, no outline at rest, 2px accent inner ring on
  focus. Note line (13px) under the form: This form goes straight to
  ambashir02@gmail.com.
- Detail rows as home + social links GitHub · LinkedIn · X (exact old URLs kept).

## Route `*` (NotFound)

- h1: **Nothing here.**
- Supporting line: The page you wanted is not on this site.
- Action: **Back home** → `/`

---

## Checks applied before writing any markup

- Every headline ≤ 2 lines at 1440 / 768 / 390: hero 16 chars; section headings 2–5
  words; `/contact` prompt is a paragraph at ≤28px, not a heading.
- Supporting lines ≤ 22 words: hero 14 · `/projects` 21 · close prompts 5–6.
- One primary action name everywhere: **Start a project** (close sections) and
  **Contact** (rail) / **Send message** (form) / **Back home** (404) — one per screen.
- No invented proof anywhere: years from GitHub API or the old timeline; no user
  counts, no quotes, no logos.
- Lint vocabulary avoided: no robust/seamless/unlock/etc.; no "Field notes"-style
  labels; no "Step 1"; no instrument-panel dots; middle dots only never used between words.
- Micro-typography: curly apostrophes ', en dash –, tabular-nums on year columns,
  text-wrap balance on headings, pretty on paragraphs.
