# Firebase BBS setup

The BBS is a standalone static page at `/bbs.html`. It uses Firebase Web SDK modules, anonymous Firebase Authentication, and Cloud Firestore. It does not depend on the baseball game save database.

## Configure the Firebase web app

1. In Firebase Console, create/select a project and register a Web app.
2. Enable **Authentication → Sign-in method → Anonymous**.
3. Create a Cloud Firestore database.
4. Copy `firebase-config.example.js` to `firebase-config.js`, then fill in the Web app config from Project settings. Firebase Web config is public by design; do not put service-account keys or other admin credentials in this file.
5. Deploy `firebase-config.js` at the site root. It is intentionally not committed; add it to the hosting deployment artifact or configure a build secret/environment mechanism that emits the public web config file.
6. Publish `firestore.rules` in Firebase Console → Firestore → Rules.
7. Consider enabling Firebase App Check (reCAPTCHA Enterprise or reCAPTCHA v3) before opening the public board to reduce automated abuse. Monitor usage and billing in Firebase Console.

The site expects `window.GIOVGAMES_FIREBASE_CONFIG` to be set by `/firebase-config.js`. If the file is absent or not configured, the page displays a setup notice and disables posting; there is no fake local-only success state.

## Data and moderation

Posts are stored in the `bbsPosts` collection with `nickname`, `game`, `message`, `authorUid`, and server-generated `createdAt`. Firestore rules allow public reads, authenticated creates with constrained fields and lengths, and deny browser updates/deletes. The board displays up to 50 newest posts using text-safe DOM APIs.

Because Firebase anonymous accounts can still be abused, review reports and Firestore usage. The initial rules intentionally do not let the public client delete posts. Add an owner-only moderation path using a trusted backend/Admin SDK before offering in-product moderation; never expose service credentials in browser code.

## Test checklist

- With a configured Firebase web app, confirm anonymous sign-in succeeds.
- Post one harmless test message and verify it appears after reload and from a second browser.
- Confirm oversized/empty content is rejected and unauthenticated writes are denied.
- Confirm `/bbs.html` remains usable on mobile and the game route is unchanged.
