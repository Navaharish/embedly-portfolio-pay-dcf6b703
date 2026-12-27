# Embeddly business and legal pages

## Goal

Prepare Privacy, Terms and Refund pages plus consistent company details, visible to you in the preview only, and kept off the live site until you approve the final wording.

## What will be built

### 1. Three pages, hidden from students until approved

- `/privacy` — Privacy Policy, including the Grievance Officer section
- `/terms` — Terms and Conditions
- `/refund` — Refund and Cancellation Policy

Each page carries one internal status: Draft, Awaiting company information, Awaiting legal review, or Approved for publication.

- The status is never shown to students.
- While a page is not "Approved for publication", it opens only in the preview. On embeddly.in it shows "Page not found", is left out of the sitemap, and has no footer link.
- In the preview only, a small note at the top of each page shows its status and lists the items still awaiting confirmation.
- Starting statuses: Privacy and Refund — Awaiting company information; Terms — Draft.

### 2. Grievance Officer section (on the Privacy page)

Using only what you supplied:

- Name: Navaharish
- Designation: CEO
- Email: admin@squaroots.com
- Phone: +91 82480 74812
- How to submit a complaint, what to include, how it is acknowledged, reviewed and resolved — taken from your "Student Complaint Submission and Resolution" document.

Adjustments to your document so it matches the current site: the complaint details ask for "Basic Plan" and "Salem" only (Classic and Chennai are no longer offered), and the two "[Insert official …]" blanks are filled with the email and phone above.

### 3. Refund and Cancellation Policy

Your uploaded policy, kept in its structure and covering all nine topics you listed (student cancellation, before and after commencement, cancellation by Embeddly, postponement, duplicate payments, payment deducted but not confirmed, how to request, processing and communication).

Every financial commitment is replaced by a clearly marked placeholder such as "[Pending management approval: …]" — see the confirmation list below.

### 4. Privacy Policy and Terms

You have not supplied wording for these, so they will be drafts built only from verifiable facts:

- Privacy: what the enrolment form actually collects (name, email, phone, plan, 18+ declaration), why, who receives it (Razorpay for payment, Cloudflare for the human check, the email sender for receipts, Lovable for hosting and visit statistics), the hosting cookie, and how to contact the Grievance Officer. Retention periods, data-deletion procedure and consent-withdrawal wording stay as placeholders for legal review.
- Terms: who operates Embeddly, 18+ eligibility, the workshop name and planned timing, fee and payment through Razorpay, a pointer to the Refund policy, and conduct during training. Liability, governing law, jurisdiction and certificate terms stay as placeholders for legal review.

### 5. Company information in the footer and on legal pages

One shared company block used in the footer and on all three pages:

- Brand: Embeddly
- Legal entity: as confirmed (see question 1 below)
- Registered office: exactly as you typed it
- Email: admin@squaroots.com / lead@embeddly.in
- Phone: +91 82480 74812 / +91 91502 55738

The footer change is not legal wording, so it will appear on the live site the next time you publish.

## Information that needs your confirmation

1. Legal entity name. You wrote "Squaroots LLP"; the site, the receipt email and your complaint document say "Squaroots Technology LLP". I will ask which is the registered name before writing it anywhere, and use that one everywhere.
2. Registered office address. As typed: "105/3A,SEENI PRESS Ist, STREET Chellakuttikadu, Kitchipalayam, Kitchipalayam Police Station, Salem, Salem- 636015, Tamil Nadu, India". The wording "SEENI PRESS Ist, STREET" and the repeated "Kitchipalayam" and "Salem" look like they may be copy errors; I will use it exactly as given unless you send a corrected line.
3. Which email is for what: admin@squaroots.com is used for the Grievance Officer and refund requests; lead@embeddly.in is shown only as a general contact. Tell me if that should differ.
4. Refund items in your document that will become placeholders until management approves:
   - "Approved refunds will generally be initiated within 5–7 business days"
   - "An administrative cancellation deduction will apply" (no amount given)
   - Refund amount or percentage before commencement
   - Refund eligibility after commencement
   - What "course commencement date" is, since the February 2027 day is not fixed
   - Whether refunds apply if Embeddly postpones
5. Kit sections of your refund document. The site no longer sells a kit with enrolment, so the kit refund section and kit mentions will be left out of the draft and listed as "confirm whether still needed".
6. Complaint timelines. Your document gives no acknowledgement or resolution deadline; the page will say none until you supply them (shown as a placeholder in the preview note only).
7. Privacy and Terms items for a lawyer: data retention period, deletion and consent-withdrawal process, governing law and jurisdiction, liability limits, certificate conditions.

## What will not change

- The enrolment form, its fields, price, CHRISTMAS10, the Turnstile check and the 18+ declaration.
- Razorpay links, the payment webhook and receipts; payments stay paused.
- The database: no tables, records or access rules are touched. The held migration stays held.
- Only one registration form exists now (`/enrol`); `/KKR` was removed at your request and stays a redirect.
- Nothing is published by this work.

## Not included (already tracked separately)

- Privacy notice link and separate consent choices on the enrolment form (waits on the held migration and an approved Privacy page).
- Razorpay webhook secret, rate-limiting review, email domain verification.

## Technical details

- `src/lib/legal.ts`: company facts (entity, address, emails, phones, Grievance Officer), the per-page review status map, and a list of pending confirmation items per page. `src/lib/site.ts` contact constants are reused, not duplicated.
- `src/components/legal.tsx`: shared `LegalPage` layout, `CompanyDetails` block, `Pending` placeholder marker, and a preview-only `ReviewNote`.
- Routes `src/routes/privacy.tsx`, `terms.tsx`, `refund.tsx`: a server-side host check (per the preview-host-checks skill) throws `notFound()` on non-preview hosts unless the status is `approved`; `staticData.sitemap` is `false` until approval; `head()` sets `noindex` while unapproved.
- Footer in `src/components/site.tsx` renders `CompanyDetails`; legal links render only for approved pages.
- Read the project's visitor-analytics settings before writing the analytics paragraph of the Privacy page, and describe only tools found in the code.
- Tests in `src/test/legal.test.ts`: unapproved pages are hidden on public hosts and visible on preview hosts; approved pages are visible everywhere; footer links follow status.
- Check in the browser: the three pages render in the preview with the review note, the footer shows the company block, `/enrol` is unchanged.
- Update `roadmap.md` Phase 3 and commit.
