// The 15 campus buildings from the CP4 prototype (Screen 2D), with approximate
// map coordinates for the Find Food map and the Post Details map snippet.
// Coordinates come from OpenStreetMap (Nominatim building lookups).

export const BUILDINGS = [
  { name: 'Butler Library', short: 'Butler', lat: 40.80637, lng: -73.96318 },
  { name: 'Carman Hall', short: 'Carman', lat: 40.80659, lng: -73.9641 },
  { name: 'Dodge Hall', short: 'Dodge', lat: 40.80797, lng: -73.96318 },
  { name: 'East Campus', short: 'East Campus', lat: 40.8072, lng: -73.95885 },
  { name: 'Hamilton Hall', short: 'Hamilton', lat: 40.80684, lng: -73.96169 },
  { name: 'John Jay Hall', short: 'John Jay', lat: 40.80588, lng: -73.96236 },
  { name: 'Lerner Hall', short: 'Lerner', lat: 40.80684, lng: -73.96401 },
  { name: 'Milstein Center (Barnard)', short: 'Milstein', lat: 40.8096, lng: -73.96369 },
  { name: 'Mudd (Seeley W. Mudd)', short: 'Mudd', lat: 40.80932, lng: -73.95988 },
  { name: 'Northwest Corner', short: 'NW Corner', lat: 40.80995, lng: -73.96204 },
  { name: 'Philosophy Hall', short: 'Philosophy', lat: 40.80738, lng: -73.96097 },
  { name: 'Pupin Hall', short: 'Pupin', lat: 40.80998, lng: -73.96135 },
  { name: 'Schermerhorn Hall', short: 'Schermerhorn', lat: 40.80853, lng: -73.96042 },
  { name: 'Uris Hall', short: 'Uris', lat: 40.80898, lng: -73.96127 },
  { name: 'Wien Hall', short: 'Wien', lat: 40.80672, lng: -73.95966 },
]

export const CAMPUS_CENTER = [40.80822, -73.96184] // Low Library

export function findBuilding(name) {
  return BUILDINGS.find((b) => b.name === name) || null
}

export const SERVINGS = ['1-5', '6-10', '11-20', '20+']
