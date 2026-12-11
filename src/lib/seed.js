// Creates 4 realistic posts so Find Food is not empty in the demo video.
// Open the app with ?seed in the URL (before the #) to see the "Add demo posts" button.
// The posts belong to whoever is logged in (Firestore rules require that), so seed
// from one account and browse from another to see the student view.
// Photos are simple drawn illustrations; post real photos through the app for the video.

import { createPost, newPostId } from '../api'
import { MINUTE, POST_LIFETIME } from './time'

const svg = (body) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${body}</svg>`)

function pizza(cx, cy, missing) {
  let slices = ''
  for (let i = 0; i < 8; i++) {
    if (i < missing) continue
    const a1 = (i * Math.PI) / 4
    const a2 = ((i + 1) * Math.PI) / 4
    const p = (a, r) => `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`
    slices += `<path d="M${cx},${cy} L${p(a1, 118)} A118,118 0 0,1 ${p(a2, 118)} Z" fill="#f2c45a" stroke="#d08a3c" stroke-width="10"/>`
    for (let k = 0; k < 2; k++) {
      const a = a1 + (a2 - a1) * (0.33 + k * 0.34)
      const r = 55 + k * 30
      slices += `<circle cx="${cx + r * Math.cos(a)}" cy="${cy + r * Math.sin(a)}" r="13" fill="#b3362b"/>`
    }
  }
  return slices
}

const PHOTOS = {
  pizza: svg(`
    <rect width="800" height="600" fill="#b98a5e"/>
    <g fill="#a87a50">${Array.from({ length: 8 }, (_, i) => `<rect y="${i * 80}" width="800" height="6"/>`).join('')}</g>
    <rect x="40" y="110" width="340" height="340" rx="8" fill="#d8b48a"/><rect x="60" y="130" width="300" height="300" fill="#efe0c8"/>
    ${pizza(210, 280, 3)}
    <rect x="420" y="110" width="340" height="340" rx="8" fill="#d8b48a"/><rect x="440" y="130" width="300" height="300" fill="#efe0c8"/>
    ${pizza(590, 280, 5)}
    <rect x="60" y="470" width="680" height="90" rx="8" fill="#cfa77b"/>
    <text x="400" y="528" font-family="Arial" font-weight="700" font-size="34" fill="#8a5a33" text-anchor="middle">JOE'S PIZZA</text>`),
  sandwiches: svg(`
    <rect width="800" height="600" fill="#e7e1d8"/>
    <rect x="70" y="90" width="660" height="420" rx="40" fill="#2a2a2a"/>
    ${[
      [170, 200, 0], [300, 190, 180], [430, 205, 0], [560, 195, 180],
      [200, 370, 180], [330, 380, 0], [470, 370, 180], [610, 385, 0],
    ]
      .map(
        ([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">
          <path d="M-70,50 L70,50 L0,-70 Z" fill="#c9924f"/>
          <path d="M-58,44 L58,44 L0,-56 Z" fill="#f0d3a0"/>
          <path d="M-62,40 L62,40" stroke="#6fae45" stroke-width="10"/>
          <path d="M-56,30 L56,30" stroke="#e7a596" stroke-width="10"/>
          <path d="M-48,20 L48,20" stroke="#d9493c" stroke-width="7"/></g>`,
      )
      .join('')}
    <rect x="180" y="520" width="440" height="50" rx="6" fill="#fff"/>
    <text x="400" y="555" font-family="Arial" font-size="26" fill="#555" text-anchor="middle">plastic wrap, ~8 halves left</text>`),
  cake: svg(`
    <rect width="800" height="600" fill="#efe4d6"/>
    <rect x="60" y="80" width="460" height="330" rx="10" fill="#fff"/>
    <path d="M90,110 H490 V250 H330 V380 H90 Z" fill="#fff6ea" stroke="#e98aa7" stroke-width="14" stroke-linejoin="round"/>
    <text x="210" y="230" font-family="Georgia" font-style="italic" font-size="44" fill="#e06d92">Go</text>
    <text x="180" y="300" font-family="Georgia" font-style="italic" font-size="44" fill="#e06d92">Lions!</text>
    ${[0, 1, 2, 3, 4, 5]
      .map((i) => {
        const x = 580 + (i % 2) * 110
        const y = 120 + Math.floor(i / 2) * 140
        return `<path d="M${x - 38},${y + 20} L${x + 38},${y + 20} L${x + 28},${y + 85} L${x - 28},${y + 85} Z" fill="#7fa7d4"/>
          <circle cx="${x}" cy="${y + 8}" r="42" fill="#fde9f0"/><circle cx="${x}" cy="${y - 14}" r="24" fill="#fbd5e3"/>`
      })
      .join('')}
    <text x="290" y="470" font-family="Arial" font-size="26" fill="#7a6a58" text-anchor="middle">GF cupcakes on the right</text>`),
  bagels: svg(`
    <rect width="800" height="600" fill="#8b6c4f"/>
    <rect x="50" y="60" width="700" height="470" rx="24" fill="#6d5139"/>
    ${[
      [170, 170], [330, 160], [490, 175], [640, 165], [190, 330], [350, 340], [510, 325],
    ]
      .map(
        ([x, y]) => `<circle cx="${x}" cy="${y}" r="72" fill="#c98a49"/><circle cx="${x - 8}" cy="${y - 8}" r="60" fill="#d99c5a"/>
          <circle cx="${x}" cy="${y}" r="20" fill="#6d5139"/>
          ${[0, 1, 2, 3, 4, 5].map((k) => `<ellipse cx="${x + 42 * Math.cos(k)}" cy="${y + 42 * Math.sin(k * 1.3)}" rx="4" ry="2" fill="#f4e6c8"/>`).join('')}`,
      )
      .join('')}
    <rect x="600" y="300" width="110" height="90" rx="12" fill="#f7f4ee"/><rect x="600" y="290" width="110" height="22" rx="8" fill="#d9e6f2"/>
    <text x="655" y="355" font-family="Arial" font-size="18" fill="#555" text-anchor="middle">cream</text>
    <text x="400" y="495" font-family="Arial" font-size="26" fill="#f1e2cc" text-anchor="middle">plain, sesame, everything</text>`),
}

const SEED_POSTS = [
  {
    photo: PHOTOS.cake,
    food: 'Half a sheet cake + 12 gluten-free cupcakes',
    servings: '11-20',
    building: 'Butler Library',
    room: 'Room 203',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 10,
    onTheWay: 0,
  },
  {
    photo: PHOTOS.bagels,
    food: 'Bagels and cream cheese from Absolute Bagels',
    servings: '6-10',
    building: 'Milstein Center (Barnard)',
    room: 'Room 102',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 25,
    onTheWay: 1,
  },
  {
    photo: PHOTOS.pizza,
    food: "4 pizzas from Joe's, cheese and pepperoni",
    servings: '11-20',
    building: 'Lerner Hall',
    room: 'Room 555',
    needsSwipe: false,
    whoCanGetIn: '',
    minutesAgo: 45,
    onTheWay: 2,
  },
  {
    photo: PHOTOS.sandwiches,
    food: 'Turkey and veggie sandwiches from Hamilton Deli',
    servings: '6-10',
    building: 'East Campus',
    room: 'Room 1002, 10th floor lounge',
    needsSwipe: true,
    whoCanGetIn: "Columbia students with a CUID only. Barnard IDs can't swipe in.",
    minutesAgo: 80,
    onTheWay: 3,
  },
]

export async function seedDemoPosts(user) {
  const now = Date.now()
  for (const p of SEED_POSTS) {
    const notifyAt = now - p.minutesAgo * MINUTE
    await createPost(
      newPostId(),
      {
        ...p,
        notifyAt,
        expiresAt: notifyAt + POST_LIFETIME,
        onTheWay: Array.from({ length: p.onTheWay }, (_, i) => `demo-student-${i + 1}`),
      },
      user,
    )
  }
}
