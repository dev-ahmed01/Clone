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
   "instalmentNote": "Instalments may be available",
   "visaTerms": true
  },
  "image": "assets/iq-kingston-room.webp",
  "url": "listing-page.html",
  "local": true
 },
 {
  "id": "quebec",
  "name": "Quebec House",
  "city": "Kingston",
  "address": "Kingston upon Thames, KT2 6BJ",
  "price": 321,
  "types": [
   "Studio",
   "Flat",
   "En suite"
  ],
  "bills": true,
  "features": [
   "Study spaces",
   "Private bathrooms",
   "Bike storage",
   "On-site laundry",
   "CCTV",
   "Games room",
   "Social spaces",
   "Courtyard",
   "Common kitchen"
  ],
  "near": "Kingston University · approx. 10 min walk",
  "walkingTimes": {
   "Kingston University": 10,
   "Kingston Railway Station": 11,
   "Kingston College": 12
  },
  "booking": {
   "cashback": 100,
   "propertyCashback": 50,
   "groupDiscount": 75,
   "instalmentCounts": [
    1,
    4
   ],
   "instalmentCount": 4,
   "instalmentNote": "Sample instalment plan",
   "deposit": 200,
   "guarantor": "UK guarantor required",
   "internship": 500
  },
  "image": "https://uniacco.imgix.net/inventory/Quebec_House_room_1.webp?auto=format&fit=max&w=800",
  "url": "property-listing.html?id=quebec",
  "local": true,
  "isDemo": true
 },
 {
  "id": "axo",
  "name": "AXO Kingston",
  "city": "Kingston",
  "address": "180-190 London Road, Kingston upon Thames, KT2 6QW",
  "price": 336,
  "types": [
   "Studio",
   "Flat"
  ],
  "bills": true,
  "features": [
   "Study spaces",
   "On-site gym",
   "Private bathrooms",
   "Bike storage",
   "On-site laundry",
   "CCTV",
   "Cinema room",
   "Games room",
   "Social spaces",
   "Outdoor area",
   "Roof terrace",
   "On-site maintenance",
   "Step-free access"
  ],
  "near": "Kingston University · approx. 12 min walk",
  "walkingTimes": {
   "Kingston University": 12,
   "Kingston Railway Station": 14,
   "Kingston College": 14
  },
  "booking": {
   "cashback": 50,
   "propertyCashback": 75,
   "groupDiscount": 25,
   "instalmentCounts": [
    1,
    5
   ],
   "instalmentCount": 5,
   "instalmentNote": "Sample instalment plan",
   "deposit": 250,
   "guarantor": "No UK guarantor required",
   "internship": 500
  },
  "image": "https://uniacco.imgix.net/inventory/Standard_Studio_room_XRge4za.jpeg?auto=format&fit=max&w=800",
  "url": "property-listing.html?id=axo",
  "local": true,
  "isDemo": true
 },
 {
  "id": "davidson",
  "name": "Davidson House",
  "city": "Kingston",
  "address": "3-5 Penrhyn Road, Kingston upon Thames, KT1 2BT",
  "price": 280,
  "types": [
   "En suite",
   "Studio",
   "Non en suite"
  ],
  "bills": false,
  "features": [
   "Study spaces",
   "Private bathrooms",
   "Bike storage",
   "On-site laundry",
   "CCTV",
   "Games room",
   "Social spaces",
   "Vending machine",
   "Cinema room",
   "Secure entry",
   "Courier handling"
  ],
  "near": "Kingston University · approx. 14 min walk",
  "walkingTimes": {
   "Kingston University": 14,
   "Kingston Railway Station": 17,
   "Kingston College": 16
  },
  "booking": {
   "cashback": 75,
   "propertyCashback": 100,
   "groupDiscount": 50,
   "instalmentCounts": [
    1,
    6
   ],
   "instalmentCount": 6,
   "instalmentNote": "Sample instalment plan",
   "deposit": 300,
   "guarantor": "International guarantor accepted",
   "internship": 500
  },
  "image": "https://uniacco.imgix.net/inventory/Classic_Ensuite_room_1FhvHKP.jpg?auto=format&fit=max&w=800",
  "url": "property-listing.html?id=davidson",
  "local": true,
  "isDemo": true
 },
 {
  "id": "penrhyn",
  "name": "One Penrhyn Road",
  "city": "Kingston",
  "address": "1 Penrhyn Road, Kingston upon Thames, KT1 2BT",
  "price": 357,
  "types": [
   "Studio",
   "Flat",
   "Non en suite"
  ],
  "bills": false,
  "features": [
   "Study spaces",
   "Private bathrooms",
   "On-site laundry",
   "Games room",
   "Garden",
   "On-site maintenance",
   "CCTV",
   "Reception & parcels",
   "Social events"
  ],
  "near": "Kingston University · approx. 22 min walk",
  "walkingTimes": {
   "Kingston University": 22,
   "Kingston Railway Station": 11,
   "Kingston College": 24
  },
  "booking": {
   "cashback": 100,
   "propertyCashback": 75,
   "groupDiscount": 75,
   "instalmentCounts": [
    1,
    5
   ],
   "instalmentCount": 5,
   "instalmentNote": "Sample instalment plan",
   "deposit": 250,
   "guarantor": "UK guarantor required",
   "internship": 500
  },
  "image": "https://uniacco.imgix.net/inventory/Studio_swkbgG0.jpg?auto=format&fit=max&w=800",
  "url": "property-listing.html?id=penrhyn",
  "local": true,
  "isDemo": true
 },
 {
  "id": "vibe",
  "name": "ViBe Student Living",
  "city": "Kingston",
  "address": "66-70 Cambridge Road, Kingston upon Thames, KT1 3LA",
  "price": 252,
  "types": [
   "En suite",
   "Non en suite",
   "Studio"
  ],
  "bills": true,
  "features": [
   "Study spaces",
   "On-site gym",
   "Bike storage",
   "On-site laundry",
   "CCTV",
   "Cinema room",
   "Games room",
   "Social spaces",
   "Courtyard",
   "Dance studio",
   "Meeting rooms",
   "Vending machine"
  ],
  "near": "Kingston University · approx. 20 min walk",
  "walkingTimes": {
   "Kingston University": 20,
   "Kingston Railway Station": 8,
   "Kingston College": 22
  },
  "booking": {
   "cashback": 75,
   "propertyCashback": 50,
   "groupDiscount": 50,
   "instalmentCounts": [
    1,
    4
   ],
   "instalmentCount": 4,
   "instalmentNote": "Sample instalment plan",
   "deposit": 200,
   "guarantor": "International guarantor accepted",
   "internship": 500
  },
  "image": "https://uniacco.imgix.net/inventory/9_Bed_Cluster_En-suite_-_Ground_Floo_room.jpeg?auto=format&fit=max&w=800",
  "url": "property-listing.html?id=vibe",
  "local": true,
  "isDemo": true
 },
 {
  "id": "arbury",
  "name": "Arbury Court",
  "city": "New Malden",
  "address": "Kingston Road, New Malden, KT3 3SS",
  "price": 259,
  "types": [
   "En suite",
   "Studio",
   "Non en suite"
  ],
  "bills": false,
  "features": [
   "Study spaces",
   "On-site gym",
   "Private bathrooms",
   "Bike storage",
   "On-site laundry",
   "CCTV",
   "Shuttle bus",
   "Social spaces",
   "Meeting rooms",
   "Vending machine"
  ],
  "near": "Kingston University · approx. 6 min walk",
  "walkingTimes": {
   "Kingston University": 6,
   "New Malden Railway Station": 5,
   "Kingston College": 8
  },
  "booking": {
   "cashback": 50,
   "propertyCashback": 0,
   "groupDiscount": 25,
   "instalmentCounts": [
    1,
    2
   ],
   "instalmentCount": 2,
   "instalmentNote": "Sample instalment plan",
   "deposit": 100,
   "guarantor": "No UK guarantor required",
   "internship": 500
  },
  "image": "https://fde-apartostudent-ayefgmadgjajg0hc.a03.azurefd.net/media/35tkru1v/bronze-ensuite.jpg?format=webp&width=1440",
  "url": "property-listing.html?id=arbury",
  "local": true,
  "isDemo": true,
  "photoSource": "https://apartostudent.com/locations/kingston-london/arbury-court/bronze-ensuite",
  "photoCredit": "aparto",
  "photoAlt": "Arbury Court Bronze Ensuite room published by aparto"
 },
 {
  "id": "bright",
  "name": "Bright House",
  "city": "Kingston",
  "address": "Kingston Hall Road, Kingston upon Thames, KT1",
  "price": 292,
  "types": [
   "En suite",
   "Non en suite",
   "Flat"
  ],
  "bills": true,
  "features": [
   "Private bathrooms",
   "On-site laundry",
   "CCTV",
   "Communal TV",
   "Shared kitchen",
   "Reception & parcels",
   "Social events"
  ],
  "near": "Kingston University · approx. 8 min walk",
  "walkingTimes": {
   "Kingston University": 8,
   "Kingston Railway Station": 8,
   "Kingston College": 10
  },
  "booking": {
   "cashback": 75,
   "propertyCashback": 25,
   "groupDiscount": 50,
   "instalmentCounts": [
    1,
    3
   ],
   "instalmentCount": 3,
   "instalmentNote": "Sample instalment plan",
   "deposit": 150,
   "guarantor": "International guarantor accepted",
   "internship": 500
  },
  "image": "https://www.hallbookers.co.uk/cache/upload/properties/1174/07_1_-1000x562.jpg",
  "url": "property-listing.html?id=bright",
  "local": true,
  "isDemo": true,
  "photoSource": "https://www.hallbookers.co.uk/halls/1174/Bright-House-Kingston.html",
  "photoCredit": "Hallbookers",
  "photoAlt": "Bright House room photograph published by Hallbookers"
 },
 {
  "id": "tribu",
  "name": "Tribu Kingston",
  "city": "Kingston",
  "address": "2 Old London Road, Kingston upon Thames, KT2 6SN",
  "price": 410,
  "types": [
   "Studio",
   "Flat",
   "En suite"
  ],
  "bills": true,
  "features": [
   "Private bathrooms",
   "Bike storage",
   "On-site laundry",
   "CCTV",
   "Social spaces",
   "Roof terrace",
   "Cinema room",
   "Meeting room",
   "Private dining",
   "Garden",
   "Breakfast"
  ],
  "near": "Kingston University · approx. 16 min walk",
  "walkingTimes": {
   "Kingston University": 16,
   "Kingston Railway Station": 20,
   "Kingston College": 18
  },
  "booking": {
   "cashback": 100,
   "propertyCashback": 0,
   "groupDiscount": 75,
   "instalmentCounts": [
    1,
    2
   ],
   "instalmentCount": 2,
   "instalmentNote": "Sample instalment plan",
   "deposit": 100,
   "guarantor": "UK guarantor required",
   "internship": 500
  },
  "image": "https://public.sturents.com/photos/9024481.jpg",
  "url": "property-listing.html?id=tribu",
  "local": true,
  "isDemo": true,
  "photoSource": "https://www.accommodationforstudents.com/student-hall/3926-tribu-kingston",
  "photoCredit": "Accommodation for Students / StuRents",
  "photoAlt": "Tribu Kingston studio photograph published on Accommodation for Students"
 },
 {
  "id": "rex",
  "name": "The Rex",
  "city": "Kingston",
  "address": "175 Clarence Street, Kingston upon Thames, KT1 1ST",
  "price": 505,
  "types": [
   "Studio",
   "Flat"
  ],
  "bills": true,
  "features": [
   "Study spaces",
   "On-site gym",
   "Private bathrooms",
   "On-site laundry",
   "Cinema room",
   "Games room",
   "Social spaces",
   "Roof terrace",
   "Private dining",
   "Concierge",
   "Kitchen cleaning",
   "Wheelchair accessible"
  ],
  "near": "Kingston University · approx. 18 min walk",
  "walkingTimes": {
   "Kingston University": 18,
   "Kingston Railway Station": 5,
   "Kingston College": 20
  },
  "booking": {
   "cashback": 50,
   "propertyCashback": 25,
   "groupDiscount": 25,
   "instalmentCounts": [
    1,
    3
   ],
   "instalmentCount": 3,
   "instalmentNote": "Sample instalment plan",
   "deposit": 150,
   "guarantor": "No UK guarantor required",
   "internship": 500
  },
  "image": "https://www.amroliving.com/wp-content/uploads/Comfort-Type-B-The-Rex-In-Kingston-Upon-Thames-London-Coliving-Studio-Apartment-Oct-25-scaled.jpg.webp",
  "url": "property-listing.html?id=rex",
  "local": true,
  "isDemo": true,
  "photoSource": "https://www.amroliving.com/development/the-rex-kingston/",
  "photoCredit": "Amro Living",
  "photoAlt": "The Rex Kingston Comfort studio photograph published by Amro Living"
 },
 {
  "id": "melrose",
  "name": "Melrose",
  "city": "London",
  "address": "Whitelands Campus, Roehampton, London, SW15 4JD",
  "price": 202,
  "types": [
   "Non en suite",
   "En suite",
   "Studio",
   "Flat"
  ],
  "bills": true,
  "features": [
   "Study spaces",
   "On-site gym",
   "Private bathrooms",
   "On-site laundry",
   "Social spaces",
   "Games room",
   "Garden",
   "Coffee bar",
   "Bike storage",
   "Courtyard",
   "Common kitchen"
  ],
  "near": "University of Roehampton · approx. 24 min walk",
  "walkingTimes": {
   "University of Roehampton": 24,
   "Barnes Railway Station": 14,
   "Richmond Park": 26
  },
  "booking": {
   "cashback": 50,
   "propertyCashback": 100,
   "groupDiscount": 25,
   "instalmentCounts": [
    1,
    6
   ],
   "instalmentCount": 6,
   "instalmentNote": "Sample instalment plan",
   "deposit": 300,
   "guarantor": "No UK guarantor required",
   "internship": 500
  },
  "image": "https://www.roehampton.ac.uk/globalassets/images/accommodation/halls-of-residence/whitelands/whitelands-bedroom-02.jpg?quality=100&width=690",
  "url": "property-listing.html?id=melrose",
  "local": true,
  "isDemo": true,
  "photoSource": "https://www.roehampton.ac.uk/student-life/accommodation/find-a-room/melrose/",
  "photoCredit": "University of Roehampton",
  "photoAlt": "Whitelands bedroom example published on the university's Melrose room page"
 }
];
