# Embeddly whole-website redesign and Cohort 1 journey

## Approved direction

Redesign the whole website, not just the journey page, as a premium engineering laboratory: dark charcoal / midnight navy surfaces, electric lime highlights, white headings, muted grey body text, subtle technical grids and circuit details. Avoid excessive gradients, glass effects, glowing buttons and decorative animation. Retain Exo typography.

Adapt the supplied Embeddly logo to lime/light lettering on a transparent background, preserving its distinctive lettering and circuit-node details. Keep the Squaroots logo unchanged.

Replace Learning Experience at `/experience` with the Cohort 1 journey. Keep the existing navigation destination and label. Place the four supplied feedback videos after the timeline in “Voices of Cohort 1”. The owner has confirmed permission from all students pictured in the supplied photographs and videos.

## 1. Establish the new visual system

- Replace the shared light purple/sage palette with semantic dark-and-lime colour tokens.
- Restyle shared buttons, header, footer, page introductions, form controls, panels, dialogs and circular navigation for consistent contrast and focus visibility.
- Use large editorial headings, generous spacing, fine borders and restrained engineering details rather than repeating ordinary card grids.
- Prepare the adapted logo and matching browser-tab icon; check logo legibility at header and phone sizes.

## 2. Apply the look throughout the website

- Recompose Home with a dark editorial introduction, existing workshop facts, trainer profile, learning areas, collaborator and plan information. Use a split text/photo layout rather than a full-width background photo.
- Carry the same design through About, Training Program, Trainer, FAQ and Contact, retaining their information and working links.
- Restyle enrolment, payment completion, complaint/refund forms and draft legal pages without changing their logic, fields or publication rules.
- Preserve the shared trainer profile and existing circular navigation behaviour. Do not introduce new navigation destinations.

## 3. Build the Cohort 1 documentary experience

Page order:

1. Split introduction: “EMBEDDLY / COHORT 01”, “FROM LEARNING TO BUILDING.”, the supplied supporting text, a real photograph and “EXPLORE THE JOURNEY”.
2. Compact overview: LEARN → IDEATE → PROTOTYPE → DESIGN & FABRICATE.
3. Connected vertical four-stage timeline.
4. Cohort memories gallery for photographs outside the four stages.
5. “Voices of Cohort 1” with the four feedback videos.
6. Final outcome: “DON'T JUST LEARN ELECTRONICS. BUILD SOMETHING REAL.” and “EXPLORE EMBEDDLY”, linking to Training Program.

Each timeline stage has its supplied title, tagline, activities, concise description and outcome:

- 01 — Electronics Foundations.
- 02 — Problem Identification & Ideation.
- 03 — Prototype Development.
- 04 — PCB Design & Fabrication.

Use the brief's learning content, without inventing projects, testimonials, statistics or achievements.

## 4. Organise the supplied photographs

| Photograph | Placement |
| --- | --- |
| basics_of_electronics_1.jpeg | Stage 01; describe the visible Arduino LED demonstration accurately |
| prototype_building_3.jpeg | Stage 03; circuit prototype with an ultrasonic sensor |
| pcb_design_1.jpeg | Stage 04; circuit design drawing |
| pcb_design_2.jpeg | Stage 04; schematic editor photograph |
| PCB_fabrication_2.jpeg | Stage 04; practical fabrication session |
| validation_cerimony_1.jpeg | Cohort memories; group photograph, without claiming an award or certification |
| WhatsApp_Image_2026-12-12_at_3.21.25_PM.jpeg | Cohort memories; shared feedback board |

There is no clearly labelled ideation photo among these uploads. Stage 02 will show its real learning content without a fake photo or placeholder. Do not infer stage membership for the memories photographs. Use the group photograph once in the introduction and the feedback-board photograph in the memories gallery if that avoids repeating images; all photographs remain accessible through their displayed locations.

Preserve photo proportions and original appearance, with no unnecessary cropping or filters. Provide descriptive alt text and no invented student names. Do not transcribe uncertain handwriting as testimonial quotations.

## 5. Make the interactions work

- Observe visible stages to highlight the active stage and update reading progress; progress represents page exploration, not a student's achievement.
- Clicking a stage indicator opens the stage and scrolls to it. Provide explicit expand/collapse controls so touch users do not depend on hover.
- Keep selection and scroll highlighting coordinated without unexpected forced scrolling.
- Open photos in a full-screen lightbox with previous/next controls, Escape to close, arrow-key navigation, focus containment and focus restoration.
- Keep image navigation scoped to the current gallery; avoid repeating photos across stages.
- Use lightweight transitions and respect reduced-motion preferences.
- Provide native video playback controls with sound enabled only by the visitor; no autoplay. Use truthful labels such as “Student feedback 1” until names are supplied.
- Keep essential content available before interaction and maintain useful server-rendered content.

## 6. Preserve existing safeguards and business facts

This is a presentation redesign, not a migration or payment change:

- Keep ₹3,800 Basic Plan, no promo code, Salem venue and first-week-of-February-2027 planned timing.
- Keep all enrol buttons pointing to `/enrol`, with no login, new location choice or kit purchase option.
- Keep payments paused; do not alter Razorpay links, verification, webhook handling or confirmation-email logic.
- Preserve Turnstile verification, 18+ declaration and consent requirements.
- Preserve complaint/refund submission, references and storage behaviour.
- Keep legal pages unapproved and hidden on the live site until separately approved.
- Preserve Squaroots LLP, contact details, existing student records and all access policies.
- Keep `/KKR` removed and redirecting home.
- Do not publish as part of this work.

## Technical details

- Use the existing TanStack Start and React structure. The current `/experience` route contains a five-step static list; replace its presentation with reusable journey, gallery and video sections.
- Define all colours in `src/styles.css` with semantic tokens and keep calls to action on shared Button variants.
- Store cohort stage descriptions and media assignments in a shared typed content module so future cohorts can be added without duplicating interaction code.
- Use IntersectionObserver for active-stage detection and a lightweight, animation-frame-coordinated mechanism for continuous reading progress; avoid continuous state updates unrelated to visual changes.
- Upload supplied media through Lovable Assets after approval; keep pointers in the project instead of large binary files.
- Inspect and, if needed, locally optimise video delivery while preserving speech and picture quality. Keep the original uploads intact. Reserve image/video dimensions, load the first visible image promptly and defer lower media; videos fetch no media until played.
- Use the existing accessible dialog conventions for the lightbox. No new map, canvas, authentication, database tables or external services are required.
- Update the `/experience` title and description for the Cohort 1 content while preserving its sitemap inclusion and existing privacy exclusions.

## Verification and completion

- Check desktop, tablet and phone layouts across all public pages and the preview-only legal pages.
- Exercise stage clicking, expansion, scroll highlighting and reading progress, gallery controls, keyboard focus, reduced motion and all four video players.
- Check every supplied photo appears in its intended place without accidental duplication or stretching.
- Verify the adapted logo, form contrast, dropdowns, validation feedback and navigation in the new theme.
- Run the existing regression suite and add focused tests for journey-selection/progress logic where needed.
- Confirm enrolment still shows ₹3,800 with payments paused, and existing form/security behaviours are retained; do not use real student submissions for visual testing.
- Resolve build errors and report any checks blocked by external hostname settings, clearly distinguishing simulated Turnstile checks from real verification.
- Present the completed preview for review without publishing or enabling payments.
