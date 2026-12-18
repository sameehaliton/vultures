# Vultures

COMS W4170: User Interface Design — Fall 2026

Vultures is an app that aims to reduce food waste on Columbia and Barnard's campuses while making free food more accessible to students. Event organizers can post leftover food, and students can see what food is available, where it is located, and whether they are able to access the building.

## Project Links

- [Main StackBlitz project](https://stackblitz.com/~/github.com/sameehaliton/vultures)
- [Working preview](https://vultures-2hic--5173--9d3f0376.local-credentialless.webcontainer.io)
- [Demo version](https://stackblitz.com/~/github.com/sameehaliton/vultures/tree/demo)
- [Final high-fidelity Figma mockups](https://www.figma.com/design/ulkYKwkKL2PvRg31Ra0m7m/Vultures-%E2%80%93-Final-Hi-Fi-Mockups)
- [Checkpoint 4 low-fidelity prototype](https://www.figma.com/design/PsCgdWB37Gc0zDuPmY9mxn/Duplicate-Vultures-%E2%80%93-CP4-Low-Fi-Prototype--Copy-?node-id=0-1&p=f&t=Zqt2BIIHqCvomO7L-0)

## Running the App

Open the StackBlitz project and give it some time to install its dependencies and start the application. The app should appear in the preview panel. If the direct preview link does not work, you can open the preview in a new tab directly from StackBlitz.

Create an account using a Columbia or Barnard email address and a password of at least eight characters.

The app can also be run locally using:

```bash
npm install
npm run dev
```

The Firebase backend is already configured.

## Demo Version

One issue we ran into when preparing the app for grading was that food posts expire two hours after students are notified. As a result, someone opening the app for the first time will likely see an empty feed.

To make it easier to test the functionality of the app, we created a separate demo branch. This version uses the same app and backend but includes a Demo Tools panel that allows you to:

- Add and remove sample food posts.
- Simulate loading and saving errors.
- Test the error messages and retry functionality.

We also included a seed script that can be used to populate the main version of the app with sample posts:

```bash
npm run seed
```

## Main Features

- Create an account using a Columbia or Barnard email address.
- Browse available food through a list or an interactive campus map.
- View food descriptions, estimated quantities, pickup locations, and building access restrictions.
- Indicate that you are on your way to pick up food.
- Post leftover food with a photo and relevant information.
- Notify students immediately or schedule a notification for when an event ends.
- View live attendee counts and mark food as all gone.
- Automatically remove expired posts from the active feed after two hours.

To test the live updates, you can open the application in two separate browser windows and sign in with different accounts. Changes made by one user should be reflected in the other user's app without having to reload the page.

## Technologies Used

- React and Vite for the frontend.
- Firebase Authentication for account creation and login.
- Cloud Firestore for storing posts and providing real-time updates.
- Leaflet and OpenStreetMap for the interactive campus map.
- Lucide React for icons.
- Figma for our prototypes and final mockups.
- StackBlitz for running the application.

## Current Limitations

There are a few remaining issues that we would want to address if we continued developing Vultures:

- Food distribution is still first come, first served. Indicating that you are on your way does not reserve food.
- Notifications currently only appear while the app is open.
- Email domains are checked, but ownership of the email address is not verified.
- Dietary information is provided through the organizer's description rather than dedicated filters.
- Students have to determine whether they can access a building themselves.
- Scheduled posts and expiration times rely on the device's clock.

## Acknowledgments

- React, Vite, Firebase, Leaflet, and Lucide React were used in the implementation.
- Map data is provided by OpenStreetMap contributors.
- Bricolage Grotesque and DM Sans were sourced from Google Fonts.
- Sample food photos were sourced from Wikimedia Commons:
  - [Pizza](https://commons.wikimedia.org/wiki/File:Pizza_from_Round_Table_Pizza_-_January_2023_-_Sarah_Stierch_01.jpg) and [bagels](https://commons.wikimedia.org/wiki/File:Bagel_Fair_-_November_2023_-_Sarah_Stierch_02.jpg) by Sarah Stierch (CC BY 4.0).
  - [Sliders](https://commons.wikimedia.org/wiki/File:A_party_tray_of_sliders_at_a_restaurant.jpg) by Prayitno (CC BY 2.0).
  - [Sheet cake](https://commons.wikimedia.org/wiki/File:Sheet_cake.jpg) by Christa Connelly (CC BY 2.0).
  - [Cookies](https://commons.wikimedia.org/wiki/File:Cookie_assortment_at_a_party_on_a_square_tray.JPG) by Tomwsulcer and [potstickers](https://commons.wikimedia.org/wiki/File:Dumplings_3.jpg) by Syced (CC0).
- The idea and name for Vultures were inspired by the Post to Vultures Slack workflow at Amazon HQ2.

## AI Process Note

Throughout Checkpoint 5, we used Claude Code and ChatGPT to help with the implementation, testing, and documentation of our project.

We provided Claude Code with our previous prototypes, project requirements, testing findings, implementation plan, and feedback throughout the development process. It helped generate initial portions of the React interface, Firebase integration, security rules, demo functionality, and this README. We also used it to identify bugs and test different interactions within the app.

We reviewed and refined the generated code, set up our own Firebase project, made decisions about which features to implement, and tested the application ourselves. One example of a decision we made was keeping the demo tools on a separate branch rather than including them in the main application.

We also used ChatGPT to help organize our documentation, prepare our video script, revise this README, and review our deliverables against the rubric. ChatGPT provided hypothetical examples for structuring evaluation notes, which are not participant evidence.
