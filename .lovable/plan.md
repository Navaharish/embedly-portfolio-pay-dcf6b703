# Home registration, Cohort 1 media and page organisation

## Confirmed direction

- Make registration the main action on Home, directly below the introduction.
- Reduce long scrolling by using carousels for workshop photographs and student feedback instead of stacking every item vertically.
- Remove student feedback video 1 from the website. Show the remaining videos in this exact order: student 3, student 4, then student 2.
- Keep the trainer profile near the bottom of Home.
- Keep the whole-website light/dark choice and background animation already requested, with reduced-motion support.
- Use only the supplied, approved student media; do not invent testimonials, student names, corporate work or achievements.
- “What we have already done” means the Cohort 1 workshop. Show it through the supplied photos and videos, not a corporate-client work section.
- Home also includes a compact animated four-stage Cohort 1 timeline; the full interactive journey remains at `/experience`.

## 1. Rebuild the Home page around the selected sections

Page order:

1. Introduction with the existing Embeddly message, primary enrolment action and a carousel of real workshop photographs.
2. Registration form directly below the introduction.
3. “Who we are”: a concise introduction to Embeddly and Squaroots LLP.
4. “What Cohort 1 did”: a compact animated four-stage timeline, followed by the supplied workshop photographs and student feedback in carousels.
5. Trainer profile near the bottom.

Remove repeated Home-only blocks that are not part of this selected structure, while keeping their useful information available on the relevant existing pages. Do not change the Basic Plan itself: it remains the single ₹3,800 plan with no promotional code, and its details remain available in the registration flow and Training Program page.

### Introduction photograph carousel

- Use the supplied electronics, PCB design, fabrication, prototyping and cohort photographs rather than adding stock imagery.
- Give PCB design and fabrication photographs prominent positions, as requested.
- Use gentle automatic movement for photographs, with visible previous/next controls and swipe support; pause on interaction and disable automatic movement for reduced-motion visitors.
- Keep a stable height on mobile and desktop so the carousel does not push the form farther down or make the page jump.

## 2. Put the real registration form on Home

- Reuse the existing `/enrol` registration form and its server action rather than creating a second registration workflow.
- Initially show a compact portion of the form. A clearly labelled “See more” control reveals the remaining fields and review section without leaving Home.
- Keep all current fields, validation, Privacy Policy link, 18+ declaration, three consent choices, Turnstile check, order summary and Salem venue information intact.
- Keep the direct `/enrol` page working for existing links and visitors who prefer a dedicated page.
- Preserve the paused-payment state: the form may collect and validate input, but no payment is enabled or tested with real money.

## 3. Present Cohort 1 media without excessive scrolling

- Replace the stacked student-video layout with a swipeable, arrow-controlled carousel.
- Order the videos as student 3 → student 4 → student 2. Remove student 1 from every rendered feedback collection, including Home and the Cohort 1 journey.
- Do not autoplay video or sound. Each video keeps native controls, its poster image and an accurate generic label.
- Present the supplied photographs in a compact carousel with captions, keyboard controls and the existing full-screen photo viewer.
- Preserve descriptive alternative text and the owner-confirmed media consent.
- Add a compact animated four-stage timeline on Home within “What Cohort 1 did”, using the same stage content as `/experience`. Animate the connecting line and active stage as the visitor scrolls, with reduced-motion support; keep the full journey on `/experience`.

## 4. Organise the remaining pages consistently

- Apply the same spacing, carousel behaviour, theme tokens and mobile layout rules across Home, Cohort 1, Training Program, About, Trainer, FAQ, Contact and the legal/request pages.
- Avoid duplicating the full registration form on other pages; other enrolment calls to action continue to open `/enrol`.
- Remove KarthiKesh Robotics from the whole website: the Home card and collaborator section, plan/FAQ/chatbot copy and every other public reference. Keep the `/KKR` redirect and do not alter historical registration or payment records.
- Keep `/KKR` removed and redirecting home.

## 5. Preserve business and security behaviour

- ₹3,800 Basic Plan, no promotional code, Salem venue and first-week-of-February-2027 planned timing remain unchanged.
- No new location, kit purchase, sign-in requirement or plan is introduced.
- Do not change registration storage, consent records, Turnstile verification, Razorpay links, webhook handling, receipt logic, legal-page approval rules or database policies.
- Do not publish the website or enable payments as part of this work.

## Technical details

- Extract the enrolment UI and state into a shared component used by both `/` and `/enrol`; keep `createRegistration`, `registrationSchema` and payment-paused checks as the single source of truth.
- Keep cohort media ordering in the typed cohort content module, and make the Home and `/experience` feedback sections consume the same ordered collection.
- Build a reusable accessible carousel component for photographs and videos, with touch/swipe, previous/next buttons, focus visibility, slide status and reduced-motion behaviour.
- Keep carousel state local; no URL, database or external service changes are needed.
- Preserve route metadata, sitemap decisions, shared Button variants and semantic colour tokens.

## Verification

- Test the exact video order and confirm feedback 1 is absent from both Home and `/experience`.
- Search the rendered site and source copy for KarthiKesh Robotics references, and update the affected collaborator tests.
- Test “See more” expansion, all registration fields, validation, consent checkboxes and Turnstile gating on Home and `/enrol`.
- Check carousel arrows, swipe, keyboard use, photo viewing, focus restoration and reduced motion.
- Check the full Home page at phone, tablet and desktop widths, especially total scroll length and carousel sizing.
- Visually check the other public pages in both light and dark themes after reorganisation.
- Run the existing regression suite and focused new tests; resolve build errors before completion.
- Confirm the fee still displays ₹3,800 and payment remains paused. Do not submit real student data or publish.
