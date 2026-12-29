# Carousel controls, Cloudinary videos and payment verification

## Confirmed choices

- Work in order: carousel controls, Cloudinary video setup, then Razorpay Test Mode.
- One seconds-per-picture setting controls both Home photo carousels. It does not control student videos.
- Use Cloudinary for video hosting.
- The owner has not yet changed the hosted Razorpay page to ₹3,800. Keep live payments paused.
- The owner approved public availability of the current Privacy, Terms and Refund drafts. This does not confirm missing legal details or authorize deployment or live-payment activation.
- Preserve student records, existing prices, registration fields, security checks and backend-only management of registrations, complaints and refunds.

## 1. Shared photo-carousel speed

The shared carousel currently advances every 5.5 seconds. Home enables automatic movement for its top photo carousel and photo gallery.

- Add an admin setting labelled “Seconds per picture”, with clear wording that a larger number means slower rotation.
- Propose a range of 2–30 seconds, allowing half-second increments and retaining 5.5 seconds as the default.
- Save it with the existing editable site content; use the current save-draft, preview and publish-confirmation workflow.
- Apply the value to both Home photo carousels, including the admin preview.
- Preserve swipe, previous/next, pause/play and reduced-motion behavior. Do not auto-advance student videos.
- Keep older content compatible by applying the default when the field is absent.

## 2. Cloudinary video setup

- Verify Cloudinary's current official upload and delivery instructions before giving dashboard steps.
- Guide the owner through account creation, uploading an intended public student video and obtaining its secure delivery address.
- Use the existing admin video editor where compatible; confirm playback format before accepting the address. Do not silently replace videos or change their order.
- Keep feedback ordered student 3, student 4, then student 2.
- Test loading, playback, cover images and single-video playback on desktop and mobile.
- Do not automatically transfer existing media to Cloudinary. Obtain permission for any transfer and its audience first.
- If the owner later wants direct Cloudinary uploads inside the admin page, assess the available connection and request credentials only through secure input; this is not required for manual uploads and delivery addresses.

## 3. Razorpay Test Mode

- Inspect current checkout, webhook, receipt and configuration paths before choosing the test setup.
- Verify official Razorpay Test Mode instructions and available hosted-page capabilities.
- Guide the owner through a separate ₹3,800 test payment page and test webhook configuration. Obtain any required secret through secure input, never chat.
- Isolate test payments, registrations and receipts from live records and production matching. Do not change the live webhook secret or enable production checkout.
- Exercise successful, failed and cancelled payment attempts; verify captured-payment confirmation, amount/email matching, duplicate events and manual review for mismatches.
- Ask the owner to complete the provider's interactive test checkout when automation cannot do so.
- Report actual provider verification separately from local simulated regression tests.

## 4. Approved legal pages and live-payment preparation, not activation

- Guide the owner to update the existing hosted payment page to ₹3,800 with no promo code.
- Verify the displayed checkout amount rather than assuming an update succeeded.
- Apply the owner's approval to all three legal pages, enabling public access, footer/form links and sitemap discovery in the updated app.
- The drafts contain internal Pending placeholders for retention, legal terms and dates. Remove internal review placeholders from public output without inventing missing terms. Preserve confirmed wording and contact instructions; use the already-confirmed first week of February 2027 rather than an invented exact date.
- Update the privacy notice version consistently with the approved public wording, preserving historical consent evidence.
- Clearly report that retention details, jurisdiction and other unresolved terms are not independently legally verified. Company approval is not a legal-compliance certification.
- Before release, check readable legal links, consent, Turnstile hostname configuration, webhook delivery and receipt delivery.
- Keep deployment and live-payment activation behind separate explicit approval.

## Technical details

- Extend the existing site-content validation/defaults rather than adding tables or changing access policies.
- Pass the configured interval through PhotoGallery to MediaCarousel, replacing the fixed timer only for the requested Home carousels.
- Restart the timer cleanly when the speed changes; preserve existing pause state and reduced-motion handling.
- Add regression tests for default compatibility, supported speed values, rejected values and the shared interval.
- Review the existing test-mode boundary before modifying payment code; production and test payment identifiers must not cross-match.

## Verification

- Run the project's relevant content, registration, payment and receipt tests and check the latest build results.
- Browser-check admin editing, draft reload, preview, public draft isolation, both carousel timings, pause/play and mobile controls.
- Browser-check Cloudinary video playback after the owner supplies a real delivery address.
- Verify Razorpay Test Mode using provider events; do not describe simulated tests as end-to-end proof.

## Waiting on the owner

- Cloudinary account setup and the intended video delivery address.
- Razorpay Test Mode page/webhook configuration and any securely supplied secret.
- Hosted live page price update and later explicit release approval.

No app changes, external uploads, payment requests or deployment will occur until the plan is approved.