// Creates 6 realistic posts so Find Food is not empty in the demo video.
// Open the app with ?seed in the URL (before the #) to see the "Add demo posts" button.
// The posts belong to whoever is logged in (Firestore rules require that), so seed
// from one account and browse from another to see the student view.
// Posts go live when seeded and expire after the usual 2 hours, so seed shortly before recording.
// Photos are real photos from Wikimedia Commons, resized:
//   pizza.jpg        Sarah Stierch, CC BY 4.0  https://commons.wikimedia.org/wiki/File:Pizza_from_Round_Table_Pizza_-_January_2023_-_Sarah_Stierch_01.jpg
//   bagels.jpg       Sarah Stierch, CC BY 4.0  https://commons.wikimedia.org/wiki/File:Bagel_Fair_-_November_2023_-_Sarah_Stierch_02.jpg
//   sliders.jpg      Prayitno, CC BY 2.0       https://commons.wikimedia.org/wiki/File:A_party_tray_of_sliders_at_a_restaurant.jpg
//   sheet-cake.jpg   christa connelly, CC BY 2.0  https://commons.wikimedia.org/wiki/File:Sheet_cake.jpg
//   cookies.jpg      Tomwsulcer, CC0           https://commons.wikimedia.org/wiki/File:Cookie_assortment_at_a_party_on_a_square_tray.JPG
//   potstickers.jpg  Syced, CC0                https://commons.wikimedia.org/wiki/File:Dumplings_3.jpg

import { createPost, newPostId } from '../api'
import { MINUTE, POST_LIFETIME } from './time'
import { resizePhoto } from './photo'
import pizza from '../assets/demo/pizza.jpg'
import bagels from '../assets/demo/bagels.jpg'
import sliders from '../assets/demo/sliders.jpg'
import sheetCake from '../assets/demo/sheet-cake.jpg'
import cookies from '../assets/demo/cookies.jpg'
import potstickers from '../assets/demo/potstickers.jpg'

const SEED_POSTS = [
  {
    photo: sheetCake,
    food: 'Half a graduation sheet cake, vanilla with buttercream',
    servings: '11-20',
    building: 'Butler Library',
    room: 'Room 203',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 6,
    onTheWay: 0,
  },
  {
    photo: potstickers,
    food: 'Pork and veggie potstickers from our club night',
    servings: '6-10',
    building: 'Schermerhorn Hall',
    room: 'Room 614',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 14,
    onTheWay: 1,
  },
  {
    photo: bagels,
    food: 'Bagels from a morning info session: plain, sesame, everything',
    servings: '20+',
    building: 'Milstein Center (Barnard)',
    room: 'Room 102',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 25,
    onTheWay: 2,
  },
  {
    photo: pizza,
    food: 'Pepperoni pizza, about one and a half pies left',
    servings: '6-10',
    building: 'Lerner Hall',
    room: 'Room 555',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 38,
    onTheWay: 3,
  },
  {
    photo: sliders,
    food: 'Burger sliders from a mixer, about 15 left',
    servings: '11-20',
    building: 'East Campus',
    room: 'Room 1002, 10th floor lounge',
    needsSwipe: true,
    whoCanGetIn: "Columbia students with a CUID only. Barnard IDs can't swipe in.",
    minutesAgo: 52,
    onTheWay: 1,
  },
  {
    photo: cookies,
    food: 'Cookie tray and chocolate pretzels from a department reception',
    servings: '20+',
    building: 'Philosophy Hall',
    room: 'Room 301, outside the lounge',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 75,
    onTheWay: 0,
  },
]

// Load a bundled photo and shrink it the same way a photo posted through the app is.
async function loadPhoto(url) {
  const blob = await (await fetch(url)).blob()
  return resizePhoto(new File([blob], url.split('/').pop(), { type: blob.type || 'image/jpeg' }))
}

export async function seedDemoPosts(user) {
  const now = Date.now()
  for (const p of SEED_POSTS) {
    const notifyAt = now - p.minutesAgo * MINUTE
    await createPost(
      newPostId(),
      {
        ...p,
        photo: await loadPhoto(p.photo),
        notifyAt,
        expiresAt: notifyAt + POST_LIFETIME,
        onTheWay: Array.from({ length: p.onTheWay }, (_, i) => `demo-student-${i + 1}`),
      },
      user,
    )
  }
}
