# Embeddly PCB Workshop Page Plan

Create an independent workshop page at **embeddly.in/pcbworkshop** without changing the existing pages, navigation, enrolment journeys or payment setup.

## Workshop page

Build a clean, professional page using Embeddly's existing Exo typography, purple and sage colour tokens, simple cards and the existing PCB artwork.

Present the confirmed event details prominently:

- **Event:** Embeddly PCB Workshop
- **Date:** 17 January 2027
- **Time:** 10:00 am–1:00 pm
- **Duration:** 3 hours
- **Mode:** Online
- **Fee:** ₹25 per person
- **Payment:** Coming soon

The hero will focus on the workshop and its practical PCB-learning theme, without an enrolment or payment button. A clearly visible notice will explain that the ₹25 payment option is coming soon; visitors will not be told they are registered or paid.

Add a concise workshop overview, an event-details card, and a section explaining that further updates will be shared in the Embeddly WhatsApp community. Do not invent certificates, kits, takeaways, prerequisites, seat counts or other benefits that have not been confirmed.

## Join Community

Include a secondary **Join Community** option in the community section using the supplied link:

`https://chat.whatsapp.com/JntJ130V5gtASgmdA67j2W`

It will open WhatsApp in a new tab with safe external-link handling. It will not be presented as workshop registration or payment confirmation. There will be no primary payment or registration action while Razorpay is on hold.

## Confirmation email design

Prepare a branded **PCB workshop confirmation** email template for later use, including:

- A congratulatory registration message
- The 17 January 2027 date, 10:00 am–1:00 pm time and online mode
- The ₹25 fee and payment reference fields
- The supplied WhatsApp community link for further updates
- Embeddly's existing contact details

Register the template so it can be previewed with the existing email preview system. **No email will be sent in this phase.** The payment trigger remains on hold until Razorpay is resumed and payment verification is configured.

## Explicitly on hold

- The ₹25 Razorpay payment link and checkout action
- A workshop registration form and new registration records
- Payment-status changes or payment-success pages
- Automatic confirmation-email sending and Razorpay webhook changes

## Technical details

- Add a new `src/routes/pcbworkshop.tsx` leaf route with its own title, description, social metadata, canonical URL and sitemap inclusion.
- Keep confirmed workshop facts in a small shared module so the page, email and tests use the same values.
- Add the workshop email as a React Email template in `src/lib/email-templates/` and register it without adding a send trigger.
- Add focused tests for the ₹25 fee, 17 January 2027 date, 10:00 am–1:00 pm schedule, online mode, WhatsApp link and payment-coming-soon state.
- Verify `/pcbworkshop` directly on desktop and phone, including the community link and the absence of checkout or success claims.
- Smoke-test the existing homepage and enrolment page to confirm they remain unchanged; run the project tests and check the build.
