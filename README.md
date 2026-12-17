# Vultures

Free leftover food on campus. Club leaders and event organizers post a photo of their leftover food, what it is, and the exact building and room. Columbia and Barnard students see it live, tap **I'm on my way**, and pick it up. Posts disappear 2 hours after they go live, and anyone can mark a post **all gone**.

COMS W4170 User Interface Design, Fall 2026 · Checkpoint 5.

![Three Vultures screens: Find Food as a list of live posts, Find Food as a campus map with pins, and Post Details for a pizza post with the I'm on my way button](readme-images/screens.png)

## Links

| | Link | What it is |
| --- | --- | --- |
| **App** | [StackBlitz project](https://stackblitz.com/~/github.com/sameehaliton/vultures) | The app as designed (`main` branch). |
| **Demo version** | [StackBlitz project (demo)](https://stackblitz.com/~/github.com/sameehaliton/vultures/tree/demo) | The same app plus a **Demo tools** panel for adding sample posts and simulating failures (`demo` branch). |
| **Hi-fi mockups** | [Figma](https://www.figma.com/design/ulkYKwkKL2PvRg31Ra0m7m/Vultures-%E2%80%93-Final-Hi-Fi-Mockups) | Final screens and their states. |

**Opening the app:** StackBlitz installs and starts the app on its own, which takes about 30 seconds. The app appears in the preview pane on the right. To open the preview in its own tab, use the open-in-new-tab button at the top of the preview pane.

## The demo version

**Why it exists:** Vultures is a live app, and posts disappear 2 hours after they go live, so when you open it there's usually no food to look at. Its error states also only show up when something actually fails. The demo version lets you see everything and evaluate functionality in a few clicks.

**What it is:** the same app, on the same backend, plus a **Demo tools** panel. On a computer, the panel sits next to the phone frame; on a phone, tap the **Demo tools** button. The panel can:

- **Add sample posts:** puts 6 realistic food posts on Find Food, posted by a separate *Vultures Demo Organizer* account, so you see them as a student would.
- **Remove sample posts:** takes the posts you added back off.
- **Simulate failures:** **Off**, **Fail once** or **Always fail**, to show the loading, saving and error states and the **Try again** buttons.
- **Show live updates:** a reminder to open a second private window as another student and watch both update.

The app's screens and code are identical in both versions. The demo version only adds the panel (the `demo` branch is `main` plus one commit).

## Quick start (about 2 minutes)

1. Open either link above: the **App** or the **Demo version**.
2. Tap **Sign up** and create an account with a `@columbia.edu` or `@barnard.edu` email and a password of 8+ characters.
3. **Add some food.** Find Food will be empty, because posts disappear 2 hours after they go live. Choose one of these three ways to fill it:
   - **By hand:** post food from one account, then view it from a second account.
   - **Demo version:** open **Demo tools** and tap **Add sample posts**.
   - **Seed script:** run `npm run seed` in the StackBlitz terminal.

   For more detail on each, see [Find Food will likely be empty & Seeding Data](#find-food-will-likely-be-empty--seeding-data).
4. Try the main flows below.

## Find Food will likely be empty & Seeding Data

**Posts disappear 2 hours after they go live.** As a feature, not a bug: leftover food doesn't last, so the feed only shows food you can still get. It also means that anyone opening the app later than 2 hours after the last post will see an empty Find Food. There are three ways to fill it:

| Option | How | Good for |
| --- | --- | --- |
| **1. By hand** | Post food from one account, then sign in as a second account in a private window. | Seeing the whole flow as organizer and student. |
| **2. Demo version** | Open the Demo version link, then **Demo tools → Add sample posts**. | The quickest path. One click adds 6 posts. |
| **3. Seed script** | Run `npm run seed` in the StackBlitz terminal (bottom of the editor) or locally. | Filling the regular app without the demo panel. |

Options 2 and 3 post 6 sample posts (cake, potstickers, bagels, pizza, sliders, cookies) from a separate **Vultures Demo Organizer** account. You see them as a student would. To see the organizer view, post something yourself. All sample posts go through the same backend and security rules as real posts, and they disappear 2 hours after going live like any other post.

## Trying the main flows

1. **Find Food:** live posts, newest first, as a **List** or on a **Map**. Tap a card (or a pin, then its preview card) to open **Post Details**.
2. **Post Details (student):** tap **I'm on my way** (undo with **Can't make it**) or **Mark as all gone**.
3. **Post Food:** add a photo (required), fill in the form, choose **Now** or **When my event ends at [time]**, and tap **Post food**. You land on your post's organizer view.
4. **Post Details (organizer):** see the live "people on the way" count, **Mark as all gone**, or for a scheduled post **Notify now** / **Cancel post**.

**Live updates:** keep two windows open (a normal one and a private one) signed in as two different students. New posts, "on the way" counts and "all gone" update in both without refreshing, and the app shows an alert when a post you're heading to runs out.

## Seeing the loading, saving and failure states

Every core screen shows what's happening while data loads, saves or fails: placeholder cards while Find Food loads, **Posting...** and **Saving...** on buttons, and a "Couldn't load" or "Couldn't save" message with **Try again** when something fails. With a normal connection these pass quickly, so there's a switch to force failures:

- **Demo version:** **Demo tools → Simulate failures → Fail once** (or **Always fail**).
- **Regular app:** add `?fail=once` or `?fail=always` to the preview URL, before the `#` (for example `https://<preview>/?fail=once#/find`).

With **Fail once**, the first try of each action (log in, sign up, post, on my way, all gone, notify now, cancel) and the first Find Food load fail, and **Try again** then works. With failures on, saves also wait about a second, so **Posting...** and **Saving...** are easy to see.

## Running it locally

```bash
npm install
npm run dev     # then open the URL Vite prints (usually http://localhost:5173)
npm run seed    # optional: add the 6 sample posts
```

The app connects to the team's Firebase project, which is already set up. There's nothing to configure.

## How it works

| Piece | Where |
| --- | --- |
| Screens: Log in / Sign up, Find Food (List + Map), Post Food, Post Details | `src/screens/` |
| Data layer (Firebase calls, plus the failure switch) | `src/api/` |
| Security rules | `firestore.rules` |
| Seed script (`npm run seed`) | `scripts/` |
| Demo tools panel (`demo` branch only) | `src/demo/` |

- **Backend:** a team-owned Firebase project with no billing account. It uses Cloud Firestore within its no-cost quota and Firebase Authentication (email/password).
- **Data model:** one Firestore document per post in the `posts` collection: `photo`, `food`, `servings`, `building`, `room`, `needsSwipe`, `whoCanGetIn`, `notifyAt`, `expiresAt` (`notifyAt` + 2 hours), `status` (`live` or `gone`), `onTheWay` (array of user ids), `createdBy`, `createdByName`, `createdAt`, `goneAt`. "Scheduled" isn't stored: it means `notifyAt` is still in the future.
- **Live updates:** Firestore `onSnapshot` listeners keep the list, map, counts and statuses current without refreshing.
- **Photos** are stored in Firestore as JPEG data URLs, because Cloud Storage now needs a billing plan. Each photo is resized in the browser to at most 800 px on its long edge, well under Firestore's 1 MiB document limit.
- **Failures:** saves that get no answer within 15 seconds count as failed. A retried post reuses the same document id, so it can't be posted twice.
- **Accounts** are limited to `@columbia.edu` and `@barnard.edu` emails. The sign-up form checks this, and the security rules enforce it.
- **Security rules:** only school accounts can read or write; only the organizer can edit, reschedule or delete a post; any student can add or remove only themselves from "on the way", and can set a post to "gone" but not undo it.
- **Demo version:** the `demo` branch is `main` plus one commit, which adds `src/demo/` and the one line in `src/main.jsx` that shows the panel. The app's screens are identical on both branches.

## Scope and known limitations

- **Notifications:** push and email notifications are out of scope for this MVP. While the app is open, it shows in-app alerts instead: "Free food: ..." when someone else's post goes live, and "All gone: ..." for a post you said you were on the way to.
- **Email ownership isn't verified.** Firebase email/password sign-up doesn't prove the person owns the address; a real launch would require email verification.
- **Times** (scheduling and the 2-hour expiry) use each device's clock.
- **Map:** building positions come from OpenStreetMap and are approximate (one pin per building, at its center).
- **Sample posts:** each run of `npm run seed` or **Add sample posts** creates a new throwaway demo organizer account in Firebase Authentication.

## Tools used

- [React](https://react.dev) 19 and [Vite](https://vite.dev) 8 (plain JavaScript), run on [StackBlitz](https://stackblitz.com)
- [Firebase](https://firebase.google.com): Cloud Firestore and Firebase Authentication, through the JavaScript SDK (app) and the REST APIs (seed script and Demo tools)
- [Leaflet](https://leafletjs.com) with [OpenStreetMap](https://www.openstreetmap.org) tiles for the campus map
- [Lucide](https://lucide.dev) icons (`lucide-react`)
- [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) (titles) and [DM Sans](https://fonts.google.com/specimen/DM+Sans) (text) via Google Fonts
- [Figma](https://www.figma.com) for the mockups

## Acknowledgments

- **Third-party code:** React and React DOM (MIT), Vite and `@vitejs/plugin-react` (MIT), Firebase JS SDK (Apache 2.0), Leaflet (BSD 2-Clause), Lucide icons via `lucide-react` (ISC). The project setup follows the official `create-vite` React template.
- **Map data and tiles:** © OpenStreetMap contributors (ODbL), credited on the map. Building coordinates were looked up with OpenStreetMap's Nominatim search.
- **Fonts:** Bricolage Grotesque by Mathieu Triay and DM Sans by Colophon Foundry, both under the SIL Open Font License.
- **Sample post photos** (`src/assets/demo/`, from Wikimedia Commons, resized to 800 px):
  - [Pizza](https://commons.wikimedia.org/wiki/File:Pizza_from_Round_Table_Pizza_-_January_2023_-_Sarah_Stierch_01.jpg) and [bagels](https://commons.wikimedia.org/wiki/File:Bagel_Fair_-_November_2023_-_Sarah_Stierch_02.jpg) by Sarah Stierch, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
  - [Sliders](https://commons.wikimedia.org/wiki/File:A_party_tray_of_sliders_at_a_restaurant.jpg) by Prayitno, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
  - [Sheet cake](https://commons.wikimedia.org/wiki/File:Sheet_cake.jpg) by christa connelly, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
  - [Cookies](https://commons.wikimedia.org/wiki/File:Cookie_assortment_at_a_party_on_a_square_tray.JPG) by Tomwsulcer and [potstickers](https://commons.wikimedia.org/wiki/File:Dumplings_3.jpg) by Syced, [CC0](https://creativecommons.org/publicdomain/zero/1.0/)
- **Design:** the layouts started from the team's Checkpoint 4 low-fidelity Figma prototype, and type, spacing and colors come from the team's Vultures design system. The "Post to Vultures" Slack workflow at Amazon HQ2 inspired the idea and the name.

## AI process note

- **Tool:** Claude Code (Anthropic, Claude Opus 5.5).
- **What we supplied:** our project docs, project context, general findings from Checkpoint 3, the Checkpoint 4 screen spec and prototype PDFs, a detailed build plan with a hand made rubric of metrics and features we decided as a team were necessary and important (based on course and project requirements and description), data model and starting security rules, and our direction and feedback throughout. No actual user data information or private course material was given. We gathered the important insights and problems we found, worked to distill these evaluations into solid metrics, goals, and risks we wanted to address without violating anyone's privacy.
- **What it contributed:**
  - **App code:** preliminary version of the screens, components and Firebase data layer, the failure switch for showing error states, and the tightened `firestore.rules`. Mainly in verifying our work was correct as we went along. 
  - **Demo support:** Implementing and testing the seed script (`npm run seed`) and the Demo tools panel on the `demo` branch.
  - **Map data:** the campus building coordinates.
  - **Testing:** it systematically tested every user flow in a browser to look for bugs: sign-up validation, posting (with photo resizing, now and scheduled), on my way / can't make it, all gone from both the student and organizer views, notify now and cancel, live updates and in-app alerts between two signed-in users, and the loading, saving, failure and Try again states. It also checked the Firebase code and security rules against Firebase's local emulators: 25 checks, all passed. This was a level of thorough testing that would have been extremely tedious and hard to do as a human. Not only thinking of EVERY single possible sequence of events, but testing it in a controlled, systemic manner that allowed us to gather insights and properly document and address any bugs.
- **What we changed, rejected or verified:** 
  - *Backend: we created and own the Firebase project (no billing). We connected it to the app and published the security rules ourselves. We checked that the app reads and saves data from a signed-out, private browser window, and that the StackBlitz project and preview links work for someone who isn't signed in.
  - Demo setup: we rejected the AI's first idea of adding demo controls to the app itself, and its suggestion to also host a copy on GitHub Pages. We also came up with the idea of the seed script and support for testing in three ways (manual/true app, demo app with easy controls, and local testing and seeding data with a script (local setup is working in the terminal already which is why we chose this)
  - Grader oriented dev work: We wanted to make this as easy as possible to navigate and grade. We decided the app's code had to stand on its own. So the demo tools live on a separate demo branch, and the seed script is a separate file that doesn't change the app. We chose to have sample posts go through the real backend from a separate demo organizer account, so graders see them as a student would. We also kept the existing failure switch, since it's the technique taught in IA3.
  - Bugs: we reviewed and recreated the bugs the AI found while testing. We chose which to fix before the deadline (phone layout, the loading placeholder, the "Couldn't post" error staying visible, and the "Posted!" message). We dropped the rest as low impact for this scope.
  - Testing on real devices: We tested all flows, including posting with real photos on our own phones and laptops
