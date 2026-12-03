/* Homepage view of the Accom catalogue (names, weekly prices, room types, offers, links).
   Mirrors the `properties` array in listing-archive.html; tests/home.test.mjs fails if they drift apart.
   Live published properties are merged in by accom-home.js from the same dashboard API the archive uses. */
window.ACCOM_HOME_CATALOGUE=[
 {
  "id": "iq",
  "name": "iQ Kingston",
  "city": "Kingston",
  "address": "15 Wood Street, Kingston upon Thames, KT1 1TY",
  "price": 315,
  "types": [
   "En suite",
   "Studio"
  ],
  "bills": true,
  "features": [
   "Study spaces",
   "On-site gym",
   "Private bathrooms"
  ],
  "near": "Kingston University · approx. 15 min walk",
  "walkingTimes": {
   "Kingston University": 15,
   "Kingston College": 9,
   "Kingston Railway Station": 4
  },
  "booking": {
   "cashback": 100,
   "groupDiscount": 50,
   "propertyCashback": 0,
   "instalmentNote": "Instalments may be available"
  },
  "image": "assets/iq-kingston-room.webp",
  "url": "listing-page.html",
  "local": true
 },
 {
  "id": "quebec",
  "name": "Quebec House",
  "city": "Kingston",
  "address": "Cromwell Road, Kingston",
  "price": 325,
  "types": [],
  "bills": null,
  "features": [],
  "near": "",
  "walkingTimes": {},
  "booking": {},
  "image": "https://uniacco.imgix.net/inventory/Quebec_House_room_1.webp?auto=format&fit=max&w=800",
  "url": "https://uniacco.com/uk/kingston/quebec-house",
  "local": false
 },
 {
  "id": "axo",
  "name": "AXO Kingston",
  "city": "Kingston",
  "address": "London Road, Kingston",
  "price": 325,
  "types": [
   "Studio"
  ],
  "bills": null,
  "features": [],
  "near": "",
  "walkingTimes": {},
  "booking": {},
  "image": "https://uniacco.imgix.net/inventory/Standard_Studio_room_XRge4za.jpeg?auto=format&fit=max&w=800",
  "url": "https://uniacco.com/uk/kingston/axo-kingston",
  "local": false
 },
 {
  "id": "davidson",
  "name": "Davidson House",
  "city": "Kingston",
  "address": "Penrhyn Road, Kingston",
  "price": 295,
  "types": [
   "En suite"
  ],
  "bills": null,
  "features": [],
  "near": "",
  "walkingTimes": {},
  "booking": {},
  "image": "https://uniacco.imgix.net/inventory/Classic_Ensuite_room_1FhvHKP.jpg?auto=format&fit=max&w=800",
  "url": "https://uniacco.com/uk/kingston/davidson-house",
  "local": false
 },
 {
  "id": "penrhyn",
  "name": "One Penrhyn Road",
  "city": "Kingston",
  "address": "Penrhyn Road, Kingston",
  "price": 295,
  "types": [
   "Studio"
  ],
  "bills": null,
  "features": [],
  "near": "",
  "walkingTimes": {},
  "booking": {},
  "image": "https://uniacco.imgix.net/inventory/Studio_swkbgG0.jpg?auto=format&fit=max&w=800",
  "url": "https://uniacco.com/uk/kingston/one-penrhyn-road",
  "local": false
 },
 {
  "id": "vibe",
  "name": "ViBe Student Living",
  "city": "Kingston",
  "address": "Cambridge Road, Kingston",
  "price": 252,
  "types": [
   "En suite"
  ],
  "bills": null,
  "features": [],
  "near": "",
  "walkingTimes": {},
  "booking": {},
  "image": "https://uniacco.imgix.net/inventory/9_Bed_Cluster_En-suite_-_Ground_Floo_room.jpeg?auto=format&fit=max&w=800",
  "url": "https://uniacco.com/uk/kingston/vibe-student-living",
  "local": false
 }
];
