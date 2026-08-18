# Vibe — Party Discovery React Web App

A responsive, front-end-only React/Vite implementation inspired by the supplied mobile signup screenshots and the Frontend Engineering Assessment.

## Included
- Landing / discover experience with colorful hero section
- Horizontally scrolling event carousel
- Event cards with category, host, time, date, location and Join state
- Account-required bottom sheet when a guest tries to join
- Four-step signup wizard: email, username, pronouns, DOB + invite code
- Real-time/on-blur style validation and age >= 18 validation
- Loading state on signup
- Back navigation between wizard steps
- Profile screen showing the signed-up username and account stats
- My Events page showing every joined event separately
- LocalStorage persistence for user and joined events
- Responsive mobile/tablet/desktop layouts
- Terms & Conditions screen matching the supplied visual direction

## Run locally
1. Install Node.js 18+.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the local URL shown by Vite.

## Build
`npm run build`

## Notes
This is intentionally front-end only, as requested by the supplied assessment. No backend, real authentication, payment, maps API, or email verification is connected. The app simulates these interactions locally and persists state with browser localStorage.

## Signup flow update
The signup wizard now includes email verification with a simulated OTP screen, profile name, username, selectable pronouns, date of birth, invite code, validation, resend timer, and loading states. For the front-end demo, use OTP `123456`.
