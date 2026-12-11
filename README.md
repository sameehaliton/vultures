# Vultures

Free leftover food on campus. Club leaders and event organizers post a photo of their leftover food, what it is, and the exact building and room. Columbia and Barnard students see it live, tap **I'm on my way**, and pick it up. Posts disappear 2 hours after students are notified, and anyone can mark a post **all gone**.

COMS W4170 User Interface Design, Fall 2026 · Checkpoint 5 implementation.

## Links

- **StackBlitz project:** https://stackblitz.com/~/github.com/sameehaliton/vultures
- **Working preview:** https://vultures-2hic--5173--9d3f0376.local-credentialless.webcontainer.io

## How to open and run it

**On StackBlitz (what graders use):** open the StackBlitz project link. StackBlitz installs the packages and starts the app; the preview opens on its own (or open the working preview link directly). Sign up with a `@columbia.edu` or `@barnard.edu` email and any password of 8+ characters.

**Locally:**

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

### Trying the main flows

1. **Sign up** with a school email. You land on **Find Food**.
2. **Post Food:** add a photo (required), fill in the form, choose **Now** or **When my event ends at [time]**, and tap **Post food**. You land on your post's organizer view.
3. **Find Food:** live posts, newest first, as a **List** or on a **Map**. Tap a card (or a pin, then its preview card) to open **Post Details**.
4. **Post Details (student):** tap **I'm on my way** (undo with **Can't make it**) or **Mark as all gone**.
5. **Post Details (organizer):** see the live "people on the way" count, **Mark as all gone**, or for a scheduled post **Notify now** / **Cancel post**.

Use two browsers (or a normal and a private window) signed in as two different students to watch counts, new posts and "all gone" update live on both screens.

### Demo helpers (for recording the video)

- **Demo posts:** add `?seed` to the URL before the `#` (for example `https://<preview>/?seed#/find`). An **Add demo posts** link appears on Find Food and creates 4 realistic posts (cake at Butler, bagels at Milstein, pizza at Lerner, sandwiches at East Campus with "CUID only" access). The posts belong to the account that adds them, so seed from one account and browse from another to see the student view. Their photos are drawn illustrations; post real photos through the app for the video.
- **Failure state:** add `?fail=once` to the URL (or set `SIMULATE_FAILURE = 'once'` in `src/config.js`). The first attempt of each save (posting, on my way, all gone, notify now, cancel) and the first Find Food load fail, so the error message and **Try again** button can be shown; Try again then succeeds. `?fail=always` makes every attempt fail.

## Firebase setup (done once by a team member in the Firebase console)

The app uses a team-owned Firebase project with **no billing account**: Cloud Firestore within its no-cost quota and Firebase Authentication (email/password). No Hosting, Storage, Functions or Firebase CLI is needed.

1. Go to console.firebase.google.com, create a project, turn off Google Analytics, and do not attach billing.
2. Add a **Web app** and copy its `firebaseConfig` object into `src/firebase.js`, replacing the `PASTE_...` placeholders. This config is not a secret; the security rules protect the data.
3. **Build > Firestore Database > Create database**, production mode, location `nam5`. Open the **Rules** tab, paste the contents of [`firestore.rules`](firestore.rules), and **Publish**.
4. **Build > Authentication > Get started**, enable **Email/Password**.
5. **Project settings > Users and permissions:** add the other teammates.

Until step 2 is done the app runs in **demo mode** (the browser console says so): everything works, but data is kept in that browser's local storage only, so other people can't see it. Once the config is pasted in, all data goes through Firebase.

Before submitting, open the working preview link in a signed-out (private) browser window, sign up, post, and confirm the post appears.

## How it works

| Piece | Where |
| --- | --- |
| Screens: Log in / Sign up, Find Food (List + Map), Post Food, Post Details | `src/screens/` |
| Data layer (picks Firebase, or demo mode while the config is a placeholder; adds the failure simulation) | `src/api/index.js` |
| Firebase Auth + Firestore calls | `src/api/firebaseBackend.js` |
| Security rules | `firestore.rules` |
| Photo resizing | `src/lib/photo.js` |
| Campus buildings and map coordinates | `src/lib/buildings.js` |

- **Data model:** one Firestore document per post in the `posts` collection: `photo`, `food`, `servings`, `building`, `room`, `needsSwipe`, `whoCanGetIn`, `notifyAt`, `expiresAt` (`notifyAt` + 2 hours), `status` (`live` or `gone`), `onTheWay` (array of user ids), `createdBy`, `createdByName`, `createdAt`, `goneAt`. "Scheduled" is not stored: it means `notifyAt` is still in the future.
- **Live updates:** Firestore `onSnapshot` listeners keep the list, map, counts and statuses current without refreshing. Find Food shows posts with `status == "live"` and `notifyAt <= now < expiresAt`, newest first.
- **Photos** are stored in Firestore as JPEG data URLs (Cloud Storage now needs a billing plan). Each photo is resized in the browser to at most 800 px on its long edge at about 0.7 JPEG quality, which keeps it well under Firestore's 1 MiB document limit.
- **Loading, saving and failure feedback:** Find Food shows placeholder cards while loading and a "Couldn't load food" message with **Try again** on failure. Post Food shows **Posting...** and keeps every entry if posting fails, with a message and a **Try again** button. Post Details actions show **Saving...** and an inline "Couldn't save" message with **Try again**. Saves that get no answer from the server within 15 seconds count as failed; a retried post reuses the same document id, so it can't be posted twice.
- **Accounts** are limited to `@columbia.edu` and `@barnard.edu` emails, checked in the sign-up form and enforced by the security rules.
- **Security rules:** only school accounts can read or write; only the organizer can edit, reschedule or delete a post; any student can add or remove only themselves from "on the way", and can set a post to "gone" but not undo it.

## Scope and known limitations

- **Notifications:** push and email notifications are out of scope for this MVP. While the app is open, it shows in-app alerts instead: "Free food: ..." when someone else's post goes live, and "All gone: ..." for a post you said you were on the way to.
- **Email ownership is not verified.** Firebase email/password sign-up does not prove the person owns the address; a real launch would require email verification.
- **Times** (scheduling and the 2-hour expiry) use each device's clock.
- **Map:** building positions come from OpenStreetMap and are approximate (one pin per building, at its center).

## Tools used

- [React](https://react.dev) 19 and [Vite](https://vite.dev) 8 (plain JavaScript), run on [StackBlitz](https://stackblitz.com)
- [Firebase](https://firebase.google.com) JavaScript SDK: Cloud Firestore and Firebase Authentication
- [Leaflet](https://leafletjs.com) with [OpenStreetMap](https://www.openstreetmap.org) tiles for the campus map
- [Lucide](https://lucide.dev) icons (`lucide-react`)
- [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) (titles) and [DM Sans](https://fonts.google.com/specimen/DM+Sans) (text) via Google Fonts

## Acknowledgments

- **Third-party code:** React and React DOM (MIT), Vite and `@vitejs/plugin-react` (MIT), Firebase JS SDK (Apache 2.0), Leaflet (BSD 2-Clause), Lucide icons via `lucide-react` (ISC). The project setup follows the official `create-vite` React template.
- **Map data and tiles:** © OpenStreetMap contributors (ODbL), shown on the map as required. Building coordinates were looked up with OpenStreetMap's Nominatim search.
- **Fonts:** Bricolage Grotesque by Mathieu Triay and DM Sans by Colophon Foundry, both under the SIL Open Font License.
- **Design:** layouts follow the team's Checkpoint 4 low-fidelity Figma prototype; type, spacing and neutral colors come from the team's Vultures design system, with green as the main color (leaf green actions and live status, deep feather green for success, a pale sage tint for highlights, red for errors and all gone). The "Post to Vultures" Slack workflow at Amazon HQ2 inspired the idea and the name.
- **Demo post images** in `src/lib/seed.js` are simple illustrations drawn in SVG for this project.

## AI process note

- **Tools:** Claude Code (Anthropic, Claude Opus 5.5).
- **What we supplied:** our project docs (project context, Checkpoint 3 findings, the Checkpoint 4 screen spec and prototype PDFs, and a build plan listing the course requirements, data model and starting security rules).
- **What it contributed:** a first version of the app's code (screens, components, Firebase data layer, demo mode, failure simulation, demo-post seeding), the tightened `firestore.rules`, the campus building coordinates, and a draft of this README. It tested the flows in a browser in demo mode: sign-up validation, posting with photo resizing, scheduled posts and Notify now, on my way / can't make it, all gone from both views, live updates between two signed-in users, in-app alerts, and the failure and Try again states. It also ran the Firebase data code and `firestore.rules` against Firebase's local emulators (25 checks: sign-up and log-in errors, posting, retries not creating duplicates, live queries, and that the rules block non-school accounts, editing other people's posts, adding someone else to "on the way", and undoing "all gone"); all passed.
- **What we changed or verified:** _[team to fill in: e.g. connected our Firebase project, checked the rules in the console, tested with real phones and photos, wording or layout changes]._
