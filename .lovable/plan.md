# Embeddly Enrolment and Payment Plan

Every "Register Your Interest" button gets replaced by an enrolment journey. Students pick a plan, a location and an optional kit, then go to the one Razorpay page that matches what they picked. The Google Form is removed.

## New "Enrol" page (all register buttons lead here)
A simple step-by-step form with a progress bar and a price summary that stays in view:
1. **Choose plan**: Basic (1 week, Rs 2,900) or Classic (2 weeks, Rs 5,500). Classic is highlighted as the extended option. Each plan shows what is included and what is not.
2. **Choose location**:
   - Salem: Sai Foundation, Sona College of Technology.
   - Chennai: No. 19, 2nd Floor, Thiruneermalai Road, Pammal, Chennai 600075.
   - If a student picks Classic with Salem, a note says the plan includes the 2-day KKR Robotics visit in Chennai.
3. **Personal kit**: "No, I'll use the office components" is selected by default. "Yes, my own kit for home practice (+Rs 3,000)" is the other choice.
4. **Review**: plan, duration, location, kit, training fee, kit fee (shown only when Yes is picked) and the total. Totals: 2,900 / 5,900 / 5,500 / 8,500.
5. **Your details**: full name, mobile/WhatsApp, email, college, department, year of study, plus the required confirmation checkbox.
6. **Continue to Payment**: this button stays disabled until every field and the checkbox are filled in. It saves the registration as "Pending" and then opens the matching Razorpay page:
   - Basic, no kit: rzp.io/rzp/embeddlytrainingfee
   - Basic + kit: pages.razorpay.com/withKit
   - Classic, no kit: rzp.io/rzp/yBshSZE
   - Classic + kit: rzp.io/rzp/2DlV17E

Students don't need to sign in to enrol.

## Homepage sections
Hero ("Don't Just Learn Electronics. Build It.") → About → What You Will Learn → Course Plans → Training Locations → Optional Kit → Enrol call-to-action → FAQ. The trainer profile and the round scroll menu stay.

## Facts updated across the site
- Start date: from 7 December 2026.
- 24 seats.
- Two plans and two locations.
- New FAQs on duration, certificate, kit, locations, the Balaji Shastri sessions and the KKR Robotics visit.
- No promises about travel, food or accommodation.

## Payment status
- Registrations are saved as "Pending".
- A registration changes to "Paid" only after Razorpay confirms the payment directly with the site. Coming back to the website does not count as payment.
- **You need to provide:** the Razorpay webhook secret, set up in your Razorpay dashboard for the "payment captured" event. Until you add it, registrations stay Pending, and no "payment successful" message is ever shown.

## Technical details
- New `registrations` table with RLS:
  - Anyone can create a registration through a validated server function.
  - Nobody can read registrations publicly.
  - Admin reads go through the backend.
- The total and the payment link are worked out on the server from the plan and kit. Price and link config live in `src/lib/plans.ts`.
- The existing Razorpay webhook gets adapted to match each payment to its registration by email/phone, amount and registration ID (passed as a URL parameter where Razorpay supports it). The webhook signature is checked before anything changes.
- Tests cover all 4 price totals, picking the right link, and the button staying disabled until everything is filled in.
- Saved memory gets updated: the interest form is replaced and the plans and prices are recorded.
