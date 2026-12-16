// The sample posts added by `npm run seed` (and by Add sample posts in the demo version).
// Photos are files in src/assets/demo/, already sized like a photo posted through the app
// (800 px long edge). Credits for the photos are in the README.
//
// minutesAgo: how long ago the post went live. Posts disappear 2 hours after going live,
// so these stay on Find Food for between 80 minutes and almost 2 hours.
// onTheWay: how many other students are already on their way.

export const SAMPLE_POSTS = [
  {
    photoFile: 'sheet-cake.jpg',
    food: 'Half a graduation sheet cake, vanilla with buttercream',
    servings: '11-20',
    building: 'Butler Library',
    room: 'Room 203',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 1,
    onTheWay: 0,
  },
  {
    photoFile: 'potstickers.jpg',
    food: 'Pork and veggie potstickers from our club night',
    servings: '6-10',
    building: 'Schermerhorn Hall',
    room: 'Room 614',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 4,
    onTheWay: 1,
  },
  {
    photoFile: 'bagels.jpg',
    food: 'Bagels from a morning info session: plain, sesame, everything',
    servings: '20+',
    building: 'Milstein Center (Barnard)',
    room: 'Room 102',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 9,
    onTheWay: 2,
  },
  {
    photoFile: 'pizza.jpg',
    food: 'Pepperoni pizza, about one and a half pies left',
    servings: '6-10',
    building: 'Lerner Hall',
    room: 'Room 555',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 16,
    onTheWay: 3,
  },
  {
    photoFile: 'sliders.jpg',
    food: 'Burger sliders from a mixer, about 15 left',
    servings: '11-20',
    building: 'East Campus',
    room: 'Room 1002, 10th floor lounge',
    needsSwipe: true,
    whoCanGetIn: "Columbia students with a CUID only. Barnard IDs can't swipe in.",
    minutesAgo: 27,
    onTheWay: 1,
  },
  {
    photoFile: 'cookies.jpg',
    food: 'Cookie tray and chocolate pretzels from a department reception',
    servings: '20+',
    building: 'Philosophy Hall',
    room: 'Room 301, outside the lounge',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 40,
    onTheWay: 0,
  },
]
