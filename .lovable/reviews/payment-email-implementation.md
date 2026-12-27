# Embeddly — கட்டணம் மற்றும் மின்னஞ்சல் பாதுகாப்பு அறிக்கை

27 டிசம்பர் 2026. இந்த அறிக்கை இம்முறை செய்யப்பட்ட மாற்றங்களுக்கு மட்டும்; முழு சட்ட இணக்கம் அல்லது இணையதளப் பாதுகாப்புச் சான்றிதழ் அல்ல.

## 1. முடிக்கப்பட்டவை

- புதிய Basic Plan கட்டணம் **₹3,800**. CHRISTMAS10, அதன் தள்ளுபடிக் கணக்கீடு மற்றும் enrol பக்கத்தின் promo உள்ளீடு நீக்கப்பட்டன.
- கட்டணம் FAQ, chatbot, Training Program விவரம், draft Terms மற்றும் receipt preview-வில் ஒத்திசைக்கப்பட்டது.
- புதிய பதிவின் தொகை server-ல் கணக்கிடப்படுகிறது. Browser வழங்கும் promo/amount போன்ற தேவையற்ற புலங்கள் மறுக்கப்படுகின்றன.
- தற்போதைய Razorpay hosted link மாற்றப்படவில்லை: https://rzp.io/rzp/embeddlytrainingfee.
- கட்டண வசதி வெளிப்படையாக நிறுத்தப்பட்டுள்ளது. பக்கம் அல்லது மாதிரி human check வெற்றியடைந்தாலும் Continue to Payment செயல்படாது.
- பழைய ₹4,000 / ₹3,600 நிலுவைப் பதிவுகள் மாற்றப்படவில்லை. அவற்றுக்கு ₹3,800 செலுத்தப்பட்ட நிகழ்வு வந்தால் தானாக Paid ஆக்காமல் manual review-க்கு அனுப்பப்படும்.
- ஒரே email/தொகைக்கு இரண்டு pending பதிவுகள் இருந்தால் newest பதிவைத் தேர்வுசெய்யாமல் review-க்கு அனுப்பப்படும். Payer email இல்லாவிட்டாலும் review-க்கு அனுப்பப்படும்.
- Review குறிப்புகள் payment ID மூலம் நகலின்றிச் சேமிக்கப்படும்; ஏற்கனவே review-க்கு அனுப்பிய கட்டணம் redelivery-யில் தானாக Paid ஆகாது.
- `refund.created`, `refund.processed` நிகழ்வுகள் review குறிப்புகளாக மட்டும் சேமிக்கப்படும். மாணவர் பதிவின் நிலை மாற்றப்படாது; refund API அழைக்கப்படாது; refund receipt அனுப்பப்படாது.
- ஒவ்வொரு refund ID + event kind-க்கும் தனி immutable குறிப்பு: duplicate delivery கூடுதல் குறிப்பை உருவாக்காது; partial refunds தனித்தனியாக இருக்கும்; நிகழ்வு வரிசை மாறினாலும் குழுவின் குறிப்புகள் overwrite ஆகாது.

## 2. அனுமதித்த SQL மாற்றம்

முன்பு காட்டிய அதே SQL மட்டுமே பயன்படுத்தப்பட்டது: `drizzle/migrations/0007_approved_payment_review_consent_security.sql`.

- `handle_new_user()` நேரடி இயக்க அனுமதி PUBLIC/anon/authenticated-இலிருந்து நீக்கப்பட்டது; auth trigger definition மாற்றப்படவில்லை.
- `registrations`-ல் ஆறு nullable consent/age evidence columns சேர்க்கப்பட்டன. பழைய மதிப்புகளை ஊகித்து backfill செய்யவில்லை.
- Server-only `payment_reviews` மற்றும் அதற்கான indexes உருவாக்கப்பட்டன; RLS enabled, client policies இல்லை, anon/authenticated-க்கு privileges இல்லை.
- `payments.user_id` index சேர்க்கப்பட்டது.
- Refund குறிப்புகளுக்கு ஏற்கனவே உள்ள server-only `refund_requests` போதுமானதால் புதிய refund SQL தேவைப்படவில்லை.

### தரவு பாதுகாப்பு ஆதாரம்

| சரிபார்ப்பு | முடிவு |
|---|---|
| Registrations முன்னும் பின்னும் | 9 |
| Payments முன்னும் பின்னும் | 0 |
| Profiles முன்னும் பின்னும் | 2 |
| அசல் registration columns fingerprint | `0d4e1b7ecb92d6c88e9ccf9caa0b1eb7` — மாற்றத்திற்கு முன்னும் பின்னும் ஒரே மதிப்பு |
| பழைய ஒன்பது RLS policy definitions | மாறவில்லை |
| பழைய பதிவுகளில் புதிய ஆறு fields | அனைத்தும் NULL |
| புதிய payment review பதிவுகள் | 0 — மாதிரி நிகழ்வுகள் live data-வில் சேமிக்கப்படவில்லை |
| Refund request பதிவுகள் | 0 — மாதிரி நிகழ்வுகள் live data-வில் சேமிக்கப்படவில்லை |
| நான்கு நிரந்தர read-only security checks | அனைத்தும் true |

Backup நேரம் உரிமையாளர் வழங்கியது: **26 டிசம்பர் 2026, 16:47:19 UTC**. Restore இங்கு செய்யப்படவில்லை; recovery test செய்யப்படவில்லை. முழு database restore தேர்ந்தெடுத்த backup-க்குப் பிறகான தகவல்களை இழக்கச் செய்யும். முன்பு வழங்கிய rollback SQL புதிய review/consent ஆதாரங்களை நீக்கும் என்பதால் தனி destructive approval தேவை.

## 3. Webhook பாதுகாப்பு மற்றும் நிகழ்வுகள்

Raw request body-க்கு HMAC SHA-256 கையொப்பம் சரிபார்க்கப்படுகிறது; JSON parse மற்றும் data processing அதற்குப் பிறகே நடக்கும். Secret backend-only; அதன் மதிப்பு chat, browser அல்லது log-ல் காட்டப்படவில்லை.

| நிகழ்வு | கையாளல் | மீண்டும் வருதல் / தோல்வி |
|---|---|---|
| `payment.captured` | Captured + INR + exact integer paise validation; ஒரே exact pending match மட்டும் Paid; மற்றவை review | Conditional update; payment ID unique; review unique; lookup/save failure 500 |
| `payment_link.paid` | அதே captured payment validation மற்றும் reconciliation | அதே பாதுகாப்புகள் |
| `payment.failed` | Ignore; பதிவின் நிலை மாறாது | 200; receipt இல்லை |
| `refund.created` | Review-only குறிப்பு; registration unchanged | Refund ID + event kind unique; save failure 500 |
| `refund.processed` | Reported processed status validation; review-only குறிப்பு | அதே deduplication; registration unchanged |
| Unsupported events | Ignore | 200; data changes இல்லை |
| Invalid signature | Refuse | 401; data processing இல்லை |
| Invalid payload / JSON | Refuse | 400 |
| Secret இல்லாத நிலை | Fail closed | 503 |

Refund event names/payloads ஆதாரம்: https://razorpay.com/docs/webhooks/refunds.

**வரம்பு:** Hosted page registration reference-ஐ உறுதியாகத் திருப்பிக் கொடுக்காத தற்போதைய முறையில் email + exact amount மட்டுமே match செய்யப்படுகிறது. வேறு email அல்லது ambiguous match manual review-க்கு செல்லும்; ஒரு குறிப்பிட்ட மாணவர் செலுத்தியது என்பதை இந்த matching முறை தனியாக நிரூபிக்காது. புதிய Orders/payment architecture உருவாக்கப்படவில்லை.

## 4. ரசீது பாதுகாப்பு

- Verified, matched payment மட்டுமே receipt முயற்சியைத் தொடங்கும்.
- ஏற்கனவே Paid ஆன event redelivery-யிலும் முந்தைய temporary email failure-ஐ மீண்டும் முயற்சிக்க முடியும்.
- Stable key: `payment-confirmation-<payment-id>`; provider idempotency மூலம் duplicate sends தவிர்க்கப்படும்.
- Temporary failure 500; email rate limit 503 மற்றும் Retry-After; recipient suppression bypass செய்யப்படாது.
- Domain verification போன்ற send failure-ஐ வெற்றி என்று மறைக்காமல் retry-க்கு அனுப்பப்படும். Provider retry காலம் முடிந்த பின்னரும் missing receipt தானாக வந்துவிடும் என்று உறுதி அளிக்கவில்லை.

## 5. சோதனை ஆதாரம்

- `bun run test --maxWorkers=2`: **12 test files, 84 tests passed**.
- Payment/refund/signature/receipt tests தனிமைப்படுத்தப்பட்ட fixtures மற்றும் mocked sends மட்டும் பயன்படுத்தின. உண்மையான Razorpay transaction/refund/email அனுப்பவில்லை.
- Signature raw-body மாற்றத்தை கண்டறிதல், wrong signature, missing secret, ₹3,800 success, failed event, duplicate/concurrent delivery, ambiguous match, historical ₹4,000/₹3,600 mismatch, fractional paise, missing email, review/save failure redelivery சோதிக்கப்பட்டன.
- Refund created/processed, duplicates, partial refund IDs, out-of-order notes மற்றும் failure/retry சோதிக்கப்பட்டன.
- Email stable key, suppression மற்றும் temporary failure/redelivery சோதிக்கப்பட்டன.
- Browser: `/enrol`-ல் ₹3,800, promo field இல்லை, பழைய student fields/Salem venue மற்றும் explicit payment pause சரிபார்க்கப்பட்டன. Human check simulation மட்டும்; real Turnstile solve அல்ல.
- Browser: FAQ மற்றும் draft Terms புதிய தொகையைக் காட்டுகின்றன; `/KKR` இன்னும் home-க்கு redirect செய்கிறது.
- Secure secret சேமிக்கப்பட்ட பிறகு real local webhook-க்கு unsigned request 401: சரிபார்க்கப்பட்டது; data writes இல்லை.
- சமீபத்திய build entries: build OK.
- Independent code review: clean, critical/high findings 0. இது முழு app security certification அல்ல.

## 6. மின்னஞ்சல் மற்றும் வெளிப்புற செயல்கள்

`RAZORPAY_WEBHOOK_SECRET` பாதுகாப்பான input மூலம் சேமிக்கப்பட்டுள்ளது. Preview-வில் கிடைக்கிறது; published app-க்கு அடுத்த வெளியீட்டில் கிடைக்கும். வெளியீடு செய்யப்படவில்லை.

### Razorpay — உரிமையாளர் செய்யவேண்டியது

1. Existing hosted payment page-ல் ₹3,800 என்று மாற்றியதை உறுதிசெய்ய வேண்டும்; அதிலுள்ள பழைய promotion இருந்தால் நீக்க வேண்டும்.
2. தனி production release approval-க்கு பிறகு **Accounts & Settings → Webhooks**-ல் signed webhook அமைப்பை ஒத்திசைக்க வேண்டும்.
3. பயன்படுத்தவேண்டிய URL: `https://embeddly.in/api/public/razorpay-webhook`.
4. Events: `payment.captured`, `payment_link.paid` (பயன்படுத்தும் payment வகைக்கு ஏற்ப), `refund.created`, `refund.processed`.
5. Secure input-ல் சேமித்த அதே webhook secret-ஐ Razorpay Secret field-ல் பயன்படுத்த வேண்டும்; merchant API key அல்ல.

இம்முறை Test Mode webhook வேண்டாம், மாதிரி சோதனை மட்டும் என்ற உரிமையாளர் முடிவு பின்பற்றப்பட்டது. ஆகவே real Razorpay delivery, full payment success, actual refund completion அல்லது end-to-end receipts உறுதிசெய்யப்படவில்லை.

### Hostinger / Lovable Emails

`notify.embeddly.in` status: **Needs attention**; setup முழுமையடையவில்லை. சரிபார்ப்பு exact failing DNS row-ஐ இங்கு காட்டவில்லை; **More → Emails**-ல் அதை ஒப்பிட வேண்டும்.

எதிர்பார்க்கும் subdomain delegation:

| Type | Name | Value |
|---|---|---|
| NS | `notify` / `notify.embeddly.in` | `ns3.lovable.cloud` |
| NS | `notify` / `notify.embeddly.in` | `ns4.lovable.cloud` |

Hostinger: **Domains → DNS → embeddly.in → DNS records**. DNS வேறு provider-ல் managed என்றால் அங்கே பார்க்க வேண்டும். Root embeddly.in nameservers-ஐ மாற்ற வேண்டாம். பதிவுகள் ஏற்கனவே சரியாக இருந்தால் மீண்டும் edit/retry செய்ய வேண்டாம்; Lovable sender setup-இல் மீதமுள்ள failure-ஐ சரிசெய்ய வேண்டும்.

SPF/DKIM/MX உள்ளிட்ட delegated sender records Lovable-ல் நிர்வகிக்கப்படுகின்றன. Exact SPF/DKIM/DMARC values status tool-ல் வழங்கப்படவில்லை; எந்த value-யும் ஊகிக்கப்படவில்லை. Hostinger-ல் தனியாக invented TXT பதிவுகள் சேர்க்கப்படவில்லை.

## 7. இன்னும் திறந்திருப்பவை

- Real hosted ₹3,800 confirmation மற்றும் live Razorpay dashboard verification.
- DNS/sender readiness மற்றும் உண்மையான receipt delivery.
- Real Turnstile hostname authorization/solved-token check.
- Legal-page final approval, privacy/retention/withdrawal/refund commitments.
- Separate registration/course communications/optional marketing consent UI மற்றும் evidence capture; இம்முறை columns மட்டும் சேர்க்கப்பட்டன.
- Public grievance/refund request forms மற்றும் manual table-editor மாற்றங்களுக்கான automatic audit history — இந்த payment plan-க்கு வெளியே முன்பிருந்த வேலைகள்.
- Rate-limiting comparison/approval; Turnstile மட்டும் rate limiting அல்ல.
- Fresh full dependency/security scans மற்றும் production verification. Stored broad scan results பெரும்பாலும் stale; அவற்றில் findings இல்லை என்பதால் app முழுவதும் vulnerability-free என்று கூற முடியாது.

**வெளியீடு செய்யப்படவில்லை. கட்டணம் நிறுத்தத்திலேயே உள்ளது. இந்த அறிக்கை production payments தொடங்குவதற்கான அனுமதி அல்ல.**

## Technical evidence paths

- Price/schema: `src/lib/plans.ts`, `src/lib/registration.ts`, `src/lib/registration.functions.ts`.
- UI/copy: `src/routes/enrol.tsx`, `faq.tsx`, `program.tsx`, `terms.tsx`, `src/lib/chatbot.ts`.
- Webhook: `src/lib/razorpay-webhook.ts`, `src/lib/razorpay-webhook.server.ts`, `src/routes/api/public/razorpay-webhook.ts`.
- Regression tests: `src/test/razorpay-processing.test.ts`, `razorpay-email.test.ts`, `razorpay-webhook.test.ts`, `plans.test.ts`, `payment-review.security.sql`.
- SQL/recovery review: `.lovable/reviews/security-migration-review.md`.
