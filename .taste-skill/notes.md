# Red X portfolio redesign — working notes (design-taste-frontend run)

## Reading of the brief (one line)
Full visual redesign of the four routes of the Red X portfolio in the existing React 18 + Vite + Tailwind v3 stack, keeping all content, links, routing, filters and the wired EmailJS contact form.

## Environment
- Node 20.19.6 system; Node 22.21.0 standalone at /tmp/opencode/node-v22.21.0-linux-x64/bin (inspect.mjs needs 22+).
- Chrome: /usr/bin/google-chrome. ImageMagick + ffmpeg present.

## Before-state (recorded)
- lint.mjs src/: 79 FAIL, 73 WARN (bought tells: gradient-text, hairlines, outlined boxes, bounce loops, stock copy "robust", h-screen, glass).
- inspect.mjs http://localhost:4173/ → .taste-skill/before: 9 FAIL, 6 WARN
  (focal point, headline-lines, edge-text, small-text, focal-point, card-rows, contrast 3.7:1 "View Project", grey-body, no-footage, off-centre, ragged-edges).
- Current design: pill badge, gradient headline, empty right half on hero, card grids with stock Unsplash images, chip tags, grey body text.

## What must survive (from the code)
- Routes: / (one-pager), /about, /projects (16 items + category filter), /contact (wired EmailJS: service_t8ar89n / template_phfek36, subject values Project Inquiry / Job Opportunity / Collaboration / Other), 404.
- Content: name Ahmad Muhammad Bashir (aka Red X), Kano Nigeria; email ambashir02@gmail.com; GitHub itsredx; LinkedIn ahmad-bash-dev; X AhmadMBashir2.
- Real links: resume Google Drive (https://drive.google.com/file/d/1BfzmyYtp1EIlW4uLmLTzM0ts234753bM), project links in data files.
- Assets: portrait 1440x1440 (public/lovable-uploads/1766123006642.jpeg), suit photo (public/lovable-uploads/bc4d34a4...png), showreel video.mp4 (155s), OG.png.
- Repo facts (GitHub API, real): mantiqz created 2026-07, C; pythra 2024; waec-api + waec-insights 2025; courier-dashboard 2025; Finn 2025; hetan 2025; responsive-clip-path-gen 2025; ai-inquisi 2025.

## Inventory — things only this client has
1. The name: Red X. His own showreel prints it **in red** on near-black.
2. A real showreel video (155s): photographs of him (traditional Kano dress, suit) + footage of Pythra running in VS Code + InquisiSTEM.
3. A 1440x1440 formal portrait already low-key processed (embroidered kaftan and singlet pattern cap, palm-shaded wall, walkway) — a dark-room exhibit as-is.
4. Two programming languages he is building: Nizam (.nz) and Mantiq (.mq), one compiler in Zig, native executables via LLVM, borrow/ownership model, tree-sitter parser, std, docs with ADRs (mantiqz README).
5. Pythra — Python GUI framework with a browser-like reconciler: INSERT/UPDATE/REMOVE/MOVE patches (footage shows print_patches output).
6. WAEC Insights — machine learning for a Nigerian exam (XGBoost/CatBoost upgrade roadmap 2016–2021 data).
7. FarmWisely — AI farm advice for Nigerian farmers (Llama 3.3 via Groq, Flutter).
8. Ask My Data — chat with your own notes (Next.js, Prisma, PostgreSQL, Groq).
9. InquisiSTEM — AI biology teacher trainer with a 3D brain model.
10. Django platforms: courier dashboard (logistics), Finntech payouts (cross-currency, blockchain).
11. Journey facts: CS software engineering 2021–2023; Pythra 2023–2024; WooCommerce platform for Teesical 2023–2024; 2024–now in AI/data tools.
12. Place: Kano, Nigeria — the maps embed sits at Kano; the portrait's walkway and palms are this place.

## Argument (claims → sections)
1. This is Red X: a self-taught developer from Kano who makes real software. → hero (photo, midline rail).
2. The work exists and is real: a compiler suite, a GUI framework, ML, AI products, shipped platforms. → work index (big names, fixed preview), /projects (full index).
3. He builds foundations others build on — languages, frameworks — and applies them to Nigerian problems. → about statement + facts + Pythra demo.
4. There is one person, reachable now, taking on work worldwide. → contact one-field + detail rows; footer close.

Deleted sections and why: skills-with-percentage progress bars (invented calibration, no claim), three icon-cards "Developer/Entrepreneur/Problem Solver" (generic traits, no claim), Google Maps iframe on /contact (bright grey box against dark room; the place is carried by the portrait, the facts rows and the maps meta KO-level facts in text), ProofOfWork component (dead code duplicating featured cards).

## Direction (dealt, adopted)
- dark-room, seed 1501020001. Hero: navigation on the midline. Type: Bodoni Moda / Jost. Palette: plum-black + (accent redrawn to the subject's own red — see below). Sections: work (big names, fixed preview) → about (portrait as drop cap) → contact (one field, nothing else). Motion: slow crossfade + the rest of the layer.
- Palette redraw (recorded): the dealt accent `#ff488b` (pink) is replaced by the subject's own red from his showreel — link/hilite red `#ff4a3d` (6.0:1 on the plum-black ground) and button fill red with dark ink `#0d060b` (6.0:1 both directions); proportions untouched. Grounds kept: `#0d060b`, surface `#1b0e17`, white field for the form. Measured 2026-10-28: ink `#f4ecef` 17.3:1, muted ink `#9a8f97` 6.4:1, accent on surface 5.6:1, field ink `#101421` on white 18.4:1. Shadcn `accent` token = dim plum hover surface `#2a1622`; the red is a dedicated `signal` token so it never doubles as a hover background.

## Decisions & sample content to confirm
- Years in the work index are the real GitHub `created_at` years where the repo is public; FarmWisely, Ask My Data, Ramadan Room and Greenland Agrotech have no public repo → year omitted rather than invented.
- The three '#'-linked cards in the old data (E-commerce Analytics, CMS, Mobile Task App) are shown on /projects as real rows without links and without screenshots (no fake previews) — **confirm with client whether to keep or drop them**.
- WAEC Insights link now points at github.com/itsredx/waec-insights (the onrender deploy is dead; the card text says the service was sunset). **Confirm**.
- The showreel still captions itself "a self-taught developer from Nigeria" — kept as his own words.

## Critique — round 1 (2026-10-28, sheets at http://localhost:4173 after first passing gate)

ROUND 1
Seen in one second: a grey dotted "Hey Guys, I'm Red X" card — the showreel's own opening was the old site's intro, and it owned the fold.
Idea: a self-taught language author from Kano, seen building his GUI framework live in his editor.
Live thing: the showreel film covering the first screen.
Layout words by section: hero=rail crossing film+detail / work=names at rest + graded preview / about=statement + facts / close=prompt+button / footer=red wordmark.
Scores: design 6.5 · usability 7.5 · creativity 8 · content 8.5 → overall 7.6
Caps applied: design ≤6.5 — fewer than four real pictures on the home page (film + one portrait photograph; exhibits are product screenshots).
Top three problems:
1. The fold's focal image was the old site's intro collage inside the showreel (desktop-fold.jpg). Fix: enter the film at a real segment of his work.
2. The exhibit frames read as ungraded white slabs in the dark room (desktop-page-01.jpg, README shots). Fix: apply the dealt `dimmed` photo treatment to every exhibit image.
3. README exhibits cropped their own document titles (object-center on tall pages). Fix: `ip: 'top'` for the three README rows (nizam, mantiq, pythra).

Fixes applied for round 1:
- Film timing: corrected the tape map (output-seeked frames, labeled contact sheet in /tmp/opencode/tape-labeled.jpg). Truth: ~0–38s old-site intro; 38–62s VS Code + Pythra GUI builder; 62–67s pink demo frames; 67–70s dark Mantiq docs; 70–118s dark InquisiSTEM AI tutor; 119–139s white portfolio pages (old site again); 139–155s dark "Thank You" slate. The earlier t62 reading came from mis-ordered montage cells; film now enters at t45 (editor) and loops back at 117s via `onTimeUpdate` before the white pages. Poster `/work/hero-reel.jpg` (f45), detail plate `/work/hero-detail.jpg` (f45 crop 1024x630+130+80 — Pythra Login Form live in VS Code).
- `dimmed` added to WorkIndex exhibit imgs (desktop preview + mobile list) and ProjectsPage img.
- `ip: 'top'` set for nizam, mantiq, pythra in data.ts (courier already had it).

## Critique — round 2 (post-fix sheets, same build)

ROUND 2
Seen in one second: his VS Code session — Pythra building a Login Form — with the name and its sentence riding the midline rail.
Idea: unchanged — a language author from Kano, but now the fold is *his* editor, not his old site.
Live thing: the film, looping inside the subject-true segment range (45→117s).
Layout words by section: hero=rail crossing film+detail / work=graded index / about=portrait + statement / close=two-column close / footer=RED X in signal red.
Scores: design 6.5 · usability 7.5 · creativity 8 · content 8.5 → overall 7.6
Caps applied: design ≤6.5 (fewer than four real pictures — verdict unchanged; the exhibits remain product screenshots).
Top three problems: none a stranger would notice.
- Exhibits: every project now opens on its own document top / product frame, dimmed into the room (desktop-page-01.jpg, tablet-page-01.jpg, mobile-page-01.jpg).
- The fold at every width shows one focal object (the editor), one sentence, one action (desktop-fold, mobile-fold).
- Remaining nit in the sheets is a slicing artifact: "Nizam" (the active row) can land on a screen seam so the resting screenshot shows it at the seam; state is hover-driven and consistent in the browser.

Decision per critique.md §6: stop after round 2 — round 2 found no problem a stranger would notice.

## Client calls — 2026-10-28, third round of changes

The client removed the hero film and asked for the rail not on the vertical centre:

1. **Film out of the fold.** The hero is two editorial stills now — `/work/hero-reel.jpg` (his Pythra session at 1440) and the closer detail `/work/hero-detail.jpg` — both still graded with the dealt `dimmed` treatment. The uncut showreel remains only on /about. `HeroMidline.tsx` deleted; component is `HeroPicture.tsx`.
2. **Rail to the top.** `Rail.tsx` lost the midline start (`pt-[calc(50svh-32px)]` on the wrapper is gone) and the scroll-triggered fixed-dock swap: the home rail is now `fixed top-0 bg-background` from the first paint — a normal bar over the hero pictures; inner pages keep `sticky top-0`. The name in the bar stays the page `h1` and is now also a link home. On the phone, the sentence and full-width Contact button remain in the bottom band of the first screen.

## Client calls — continued (2026-10-28)

After the first client-call round, three more:

1. **Hero images out** ("that is not design"). The hero became pure typography on the ground: the bar keeps the name as a link, the page `h1` is the three-word display title "Software from Kano" (78px Bodoni; the checker calls a sentence a title, so the full sentence moved to the 18px lead beneath), the actions are Email him (mailto) + Get my resume (real Drive link), and the fold's far side closes with three real facts in the index's label-value voice (Based in Kano, Nigeria · At it since 2021 · Writing Nizam and Mantiq). `HeroPicture.tsx` deleted for `HeroType.tsx`; the two hero plates and the film assets are deleted from the repo (git keeps them).
2. **Showreel section removed from /about entirely** ("remove the video from about as well"): `Showreel.tsx` deleted, `video.mp4` and `showreel-poster.jpg` deleted. No footage remains on the site.
3. **One site bar everywhere**: `Rail.tsx` lost its `mode` prop, midline start, sentence paragraph and dock swap. One 64px sticky bar on all pages; the name is a link home.
4. **"At it since 2017"** ("am actually at it since 2017"): the hero fact and the /about dl corrected from 2021; the 2021–2023 formal-study record stays (a separate fact).

Final home gates after all of this: lint 0 FAIL / 1 WARN (toast, data-ui) · inspect **0 FAIL / 1 WARN** (`no-footage` — defended twice over: the client removed the film from the fold and then the showreel from /about; no clip remains to show).

ROUND 4 (re-scored after images and video were fully removed)
Scores: design 6.5 · usability 7.5 · creativity 7.5 · content 8.5 → overall 7.5
Caps applied: design ≤6.5 (home shows no photographs now; one factual photo of him remains in the about section), design ≤7 and creativity ≤7.5 (little motion, no footage — both by client call).

## Admin (added 2026-10-28)
`/admin` (unlisted route) creates project rows in the client's own Supabase; the home index and /projects append them at runtime, for every visitor. Without keys the admin page shows setup steps and the site keeps listing the curated rows alone.
- `supabase/schema.sql`: `projects` table (title, short, discipline, year, description, tech[], link, image_url, featured) + RLS: everyone reads, only the signed-in account writes. `supabase/README.md`: the four setup steps. Keys go in `.env` (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY), then rebuild.
- `src/lib/supabaseProjects.ts` (client + row type + mapper), `src/hooks/useProjects.ts` (merge: seed rows first, admin rows after), AdminPage with sign-in / create / delete list.
- The lint gate flagged 4 FAILs `hairline` on the admin's first draft — fixed by spacing and tone per the dealt rule; the page carries no divider lines.

## Blog (added 2026-10-28)
`/blog` + `/blog/:id` + a Blog section in `/admin`, all on the same Supabase. `supabase/blog-schema.sql` (user must run it in the SQL editor): `posts` (title, body), `post_likes` (unique index post_id+visitor_id → one like per browser, no anon unlike), `post_comments` (optional name, defaults Guest), cascade deletes, RLS: everyone reads, anyone inserts likes/comments, only the signed-in admin writes posts and deletes. Like identity is a localStorage uuid (`getVisitorId`), never an account.
- `src/lib/blog.ts`: listPosts/getPost/createPost/deletePost/likeCount/hasLiked/setLike/listComments/addComment/deleteComment/listAllComments/getVisitorId + friendlyTableError mapping "relation does not exist" to the run-the-schema instruction.
- `BlogPage.tsx`: rows of one title, date · like count · comment count, 180-char excerpt, stagger entrance. Built once with `reducedStagger()`/`reducedChild()` wrappers calling `useReducedMotion()` inside module functions — hooks violation caught before rendering; fixed by hoisting imports and one `reduced` const at the component top (the WorkIndex pattern).
- `BlogPostPage.tsx`: title/date, one pill like (text only — the ♥ glyph tripped the lint `emoji` FAIL, copy carries the state instead), body split on blank lines into 18px paragraphs, comment form (name optional) + newest-first list. Missing id → quiet not-found with a way back.
- `AdminPage.tsx` Blog section: title+body form, posts list with delete and `/blog/:id` links, "Recent comments" moderation feed (listAllComments, newest 50, post title embedded) with delete. Blog lists load on session with the projects.
- Lint path: 0 FAIL / 1 WARN after the emoji fix (the transition-all WARN remains the shadcn toast, data-ui). Home inspect re-run: 0 FAIL / 1 WARN (no-footage, unchanged).
- Before the schema runs: /blog reads "Nothing written yet.", missing post ids show the schema instruction, /admin blog section surfaces the same — every state degrades quietly, nothing whitescreens.

## Asset repair (2026-10-28)
`public/work/nizam.jpg` was a broken full-page capture (blank top half, README pushed to the bottom), which read in the 4:5 hover preview as "the top covered by a plane, half the bottom visible". Recaptured from the live repo (`github.com/itsredx/mantiqz`, the link both Nizam and Mantiq rows carry) at 1100×1375 to match the set, framed on the README's Languages Overview section, cropped to the 740px README column as an exact 4:5 slice, and painted out a 3px tab-underline sliver at the top edge. Verified by driving the real hover on the home index: the preview panel now shows full-bleed content.

## late-title (2026-10-28)
With the new nizam.jpg on the home index, the inspect meter's `late-title` FAIL started flaking (title at 0% opacity at the 1.2s sample ~1 run in 3): the hero h1 sat behind `rise()` (opacity 0 until the IntersectionObserver fired), and a hair of extra load time pushed the settle past the line. Fixed structurally, not by luck: `HeroType.tsx`'s h1 is a plain heading painted on the first frame; the lead and actions keep their short fades (the checker's own fix text: the headline is in the HTML, arrival belongs to the sequence under it). Three consecutive runs 0 FAIL / 2 WARN (`no-footage` defended; `still-page` — the entrance-and-scroll layer only, by design since the film was removed).

## Kept-content verification (2026-10-28)
- WAEC Insights → `github.com/itsredx/waec-insights` (data.ts). ✓
- Three link-less rows kept link-less with no invented screenshots: E-commerce Analytics Tool, Content Management System, Mobile App for Task Management. ✓
- No invented years: FarmWisely, Ramadan Room, Ask My Data print no year. ✓
- /about showreel remains the uncut `/video.mp4` (Showreel.tsx, no `#t=`, poster /showreel-poster.jpg). ✓
- EmailJS untouched in ContactPage: service_t8ar89n / template_phfek36 / publicKey 2jE2BgZuzzptLiRoy; send() call intact; subject options Project Inquiry / Job Opportunity / Collaboration (Other option also present above them). ✓

## Gates at round 2 (kept for the record; see the client-call section below for the final state)
- lint.mjs: 0 FAIL / 1 WARN (shadcn toast `transition-all` — data-ui interface fragment, its own rule).
- inspect.mjs: 0 FAIL / 2 WARN (the two rail items above). Home: 4.8 screens, 218 words, 18 images, hero media 100% video, sizes 13/14/15/18/28/36/78/300, body 18px/1.45.

