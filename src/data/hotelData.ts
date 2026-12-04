import type { Room } from '../types/room';

export const HOTEL_CONTACT = {
  brandName: 'Hotel Amil',
  legalName: 'Amil Hotel Private Limited',
  tagline: 'For Your Comfort...',
  street: '259-A, Madurai – Tenkasi Main Road (NH-744)',
  locality: 'Sundaranachiapuram PO, Rajapalayam – 626142',
  district: 'Virudhunagar District, Tamil Nadu, India',
  geoLat: 9.4525,
  geoLng: 77.5539,
  airportDistance: '93 km from Madurai Airport (IXM) via NH-744 (1.5–2 hrs)',
  mapsUrl: 'https://maps.google.com/?q=Hotel+Amil+Rajapalayam',
  phoneDesk: '+91 4563 233600',
  phoneReservations: '+91 78670 94947',
  phoneGrievance: '+91 81110 07108',
  emailReservations: 'reservation@hotelamil.com',
  emailInfo: 'Info@hotelamil.com',
  checkInTime: '12:00 PM',
  checkOutTime: '11:00 AM',
};

export interface FacilityAngleImage {
  url: string;
  angleLabel: string;
}

export interface FacilityWizardItem {
  id: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  hours: string;
  accentTheme: 'emerald' | 'amber' | 'bakery' | 'parking' | 'banquet' | 'pool';
  description: string;
  mobileDescription: string;
  highlights: string[];
  actionLabel: string;
  actionType: 'dining' | 'banquet' | 'roadmap' | 'rooms';
  images: FacilityAngleImage[];
}

/** Editable 6 Official Hotel Amil Facilities (concise informative copy + mobile summary) */
export const FACILITIES_WIZARD_DATA: FacilityWizardItem[] = [
  {
    id: 'restaurant',
    tabLabel: 'Restaurant',
    title: 'Saffron Restaurant',
    subtitle: 'Air-Conditioned Family Dining',
    hours: '7:30 AM – 10:30 PM Daily',
    accentTheme: 'emerald',
    description:
      'Saffron offers air-conditioned family seating with carved timber pillars and brass lighting, cooking fresh tiffin, Virudhunagar thalis, tandoor platters, and coastal fish fry alongside 24-hour room dining.',
    mobileDescription:
      'AC family dining serving South Indian tiffin, Chettinad thalis, tandoor & 24-hr room service.',
    highlights: [
      'Breakfast tiffin, thali lunch & coastal dinner',
      'Full catering for Kings Bar, Pool & Banquet',
      'Direct room delivery on +91 4563 233600',
    ],
    actionLabel: 'Explore Saffron Menus',
    actionType: 'dining',
    images: [
      { url: '/images/lifestyle/saffron-dining.jpg', angleLabel: 'Dining Hall Wide View' },
      { url: '/images/facilities/saffron-plated.jpg', angleLabel: 'Chettinad Feast Platter' },
      { url: '/images/facilities/saffron-seafood-kitchen.jpg', angleLabel: 'Seafood Grill Counter' },
    ],
  },
  {
    id: 'kings-bar',
    tabLabel: 'Kings Bar',
    title: 'Kings Bar',
    subtitle: 'Air-Conditioned Lounge Bar',
    hours: '12:00 PM – 11:00 PM Daily',
    accentTheme: 'amber',
    description:
      'Emerald paneling and dark teakwood booths create a calm evening retreat serving chilled draught beer, curated spirits, and house mocktails paired with hot starters from our kitchen.',
    mobileDescription:
      'Relaxed AC booth seating serving chilled draught beer, spirits, mocktails & hot starters.',
    highlights: [
      'Chilled draught beer, whiskies & mocktails',
      'Hot pepper & tandoor starters to your table',
      'Private AC booth seating till 11:00 PM',
    ],
    actionLabel: 'View Kitchen Starters',
    actionType: 'dining',
    images: [
      { url: '/images/facilities/bar-wide.jpg', angleLabel: 'Main Bar & Booths' },
      { url: '/images/facilities/bar-counter.jpg', angleLabel: 'Beverage Bar Counter' },
      { url: '/images/facilities/bar-lounge-corner.jpg', angleLabel: 'Corner Sofa Seating' },
    ],
  },
  {
    id: 'bakery',
    tabLabel: 'Bakery',
    title: 'Amil Bakery & Café',
    subtitle: 'Fresh Breads, Pastries & Custom Cakes',
    hours: '7:30 AM – 9:30 PM Daily',
    accentTheme: 'bakery',
    description:
      'Positioned at our highway entrance, Amil Bakery bakes flaky croissants, baguettes, focaccia, cheesecakes, and custom birthday or wedding cakes alongside hot filter coffee.',
    mobileDescription:
      'Fresh croissants, breads, cheesecake, custom celebration cakes & filter coffee.',
    highlights: [
      'Oven-warm breads, puffs & flaky croissants',
      'Cheesecake slices, apple pie & coffee',
      'Custom fresh-cream celebration cakes',
    ],
    actionLabel: 'See Bakery Selection',
    actionType: 'dining',
    images: [
      { url: '/images/facilities/bakery-counter.jpg', angleLabel: 'Pastry & Cake Counter' },
      { url: '/images/facilities/bakery-breads.jpg', angleLabel: 'Fresh Loaves & Croissants' },
      { url: '/images/facilities/bakery-coffee.jpg', angleLabel: 'Morning Coffee Bar' },
    ],
  },
  {
    id: 'car-parking',
    tabLabel: 'Car Parking',
    title: 'Free Car Parking',
    subtitle: 'Gated Private Campus Parking',
    hours: '24-Hour Security · Direct Road Entry',
    accentTheme: 'parking',
    description:
      'Drive straight inside our gated compound under a covered lobby portico for safe luggage unloading and free shaded bays for family cars, SUVs, and event buses.',
    mobileDescription:
      'Free gated private parking with covered drop-off portico and 24-hour guard watch.',
    highlights: [
      'Complimentary gated bays inside property',
      'Covered arrival portico outside reception',
      '24-hour security guard & EV plug support',
    ],
    actionLabel: 'View Highway Entrance',
    actionType: 'roadmap',
    images: [
      { url: '/images/facilities/amil-building.jpg', angleLabel: 'Campus Front Entry' },
      { url: '/images/facilities/parking-bays.jpg', angleLabel: 'Gated Courtyard Bays' },
      { url: '/images/facilities/parking-porch.jpg', angleLabel: 'Covered Lobby Portico' },
    ],
  },
  {
    id: 'banquet-hall',
    tabLabel: 'Banquet Hall',
    title: 'Amil Banquet Hall',
    subtitle: 'Weddings, Receptions & Meetings',
    hours: '7:00 AM – 11:00 PM · Up to 50–60+ Guests',
    accentTheme: 'banquet',
    description:
      'Tall arched garden windows frame our pillar-free hall for engagements, birthday parties, and corporate meets — complete with projector AV and custom Saffron catering.',
    mobileDescription:
      'Garden-view AC hall for 50–60+ guests with projector AV and custom event menus.',
    highlights: [
      'Theatre, banquet & boardroom layouts',
      'Projector, sound system & high-speed Wi-Fi',
      'Tailored vegetarian & non-veg buffets',
    ],
    actionLabel: 'Inquire for Events',
    actionType: 'banquet',
    images: [
      { url: '/images/lifestyle/banquet-hall.jpg', angleLabel: 'Grand Ballroom Hall' },
      { url: '/images/facilities/banquet-stage.jpg', angleLabel: 'Stage & Round Tables' },
      { url: '/images/facilities/banquet-conference.jpg', angleLabel: 'Boardroom & AV Setup' },
    ],
  },
  {
    id: 'swimming-pool',
    tabLabel: 'Swimming Pool',
    title: 'Outdoor Swimming Pool',
    subtitle: 'Daily-Filtered Foothill Pool',
    hours: '7:00 AM – 8:00 PM · Free for Stay Guests',
    accentTheme: 'pool',
    description:
      'Framed by coconut palms looking toward the Western Ghats foothills, our daily-filtered swimming pool welcomes stay guests for morning laps or lantern-lit evening dips.',
    mobileDescription:
      'Filtered palm-lined outdoor pool with teak loungers — complimentary for room stays.',
    highlights: [
      'Crystal water filtered fresh every morning',
      'Complimentary entry for resident guests',
      'Shaded teak loungers & chilled drinks',
    ],
    actionLabel: 'View Stays With Pool',
    actionType: 'rooms',
    images: [
      { url: '/images/lifestyle/pool-twilight.jpg', angleLabel: 'Evening Lantern Pool' },
      { url: '/images/facilities/pool-daylight.jpg', angleLabel: 'Morning Foothill View' },
      { url: '/images/facilities/pool-deck.jpg', angleLabel: 'Loungers & Towel Deck' },
    ],
  },
];

export const INITIAL_ROOMS: Room[] = [
  {
    id: 'exec-single',
    name: 'Single AC Room',
    tagline: 'Solo Business Stay',
    pricePerNight: 2625,
    maxGuests: 1,
    sizeSqFt: 240,
    bedType: 'Queen Bed',
    heroImage: '/images/family/family-lounge.jpg',
    description:
      'Air-conditioned solo room featuring a queen bed, solid-wood study desk, LED TV, mini-fridge, electric kettle, wardrobe, and safety locker.',
    amenities: [
      'Solid-Wood Work Desk',
      'Free Wi-Fi',
      'TV & Wardrobe',
      'Kettle & Mini-Fridge',
    ],
    galleryImages: [
      { url: '/images/family/family-lounge.jpg', caption: 'Work Desk, Wardrobe & TV Console' },
      { url: '/images/lifestyle/suite-flagship.jpg', caption: 'Carved Wooden Bed & Crisp Bedding' },
      { url: '/images/family/family-bath.jpg', caption: 'Clean Attached Bathroom' },
    ],
    virtualTour: {
      enabled: true,
      hasRealModel: false,
      hotspots: [
        {
          id: 'es-bed',
          label: 'Queen Bed & Wall Headboard',
          category: 'bed',
          description: 'Comfortable queen bed with bedside tables and warm reading lights.',
          position: [-1.68, 0.72, -1.25],
          cameraPosition: [0.35, 1.5, 1.15],
          photoUrl: '/images/lifestyle/suite-flagship.jpg',
        },
        {
          id: 'es-dressing',
          label: 'Dressing & Wardrobe Area',
          category: 'amenity',
          description: 'Walk-in wardrobe storage space with mirrors and luggage bench.',
          position: [-1.46, 1.05, 2.48],
          cameraPosition: [-0.3, 1.45, 2.5],
          photoUrl: '/images/family/family-lounge.jpg',
        },
        {
          id: 'es-bath',
          label: 'Bathtub & Rain Shower',
          category: 'bath',
          description: 'Modern clean bathroom with soaking tub, glass shower & hot water.',
          position: [2.24, 0.72, -2.05],
          cameraPosition: [1.35, 1.48, -0.78],
          photoUrl: '/images/family/family-bath.jpg',
        },
      ],
    },
  },
  {
    id: 'exec-double',
    name: 'Double AC Room',
    tagline: 'Twin Bed Stay',
    pricePerNight: 3675,
    maxGuests: 2,
    sizeSqFt: 300,
    bedType: 'Twin Wooden Beds',
    heroImage: '/images/lifestyle/suite-flagship.jpg',
    description:
      'Marble-floored twin AC room ideal for couples or colleagues, appointed with carved teak twin beds, sitting chairs, mini-fridge, and rain shower.',
    amenities: [
      'Twin Carved Beds',
      'Sitting Chairs & Table',
      'Mini-Fridge & Kettle',
      'Free Wi-Fi',
    ],
    galleryImages: [
      { url: '/images/lifestyle/suite-flagship.jpg', caption: 'Twin Carved Wooden Beds & Warm Lamps' },
      { url: '/images/lifestyle/suite-lounge.jpg', caption: 'Spacious Room & Sitting Corner' },
      { url: '/images/family/family-lounge.jpg', caption: 'Wardrobe, TV & Refreshment Counter' },
    ],
    virtualTour: {
      enabled: true,
      hasRealModel: false,
      hotspots: [
        {
          id: 'ed-bed',
          label: 'Beds & TV Wall',
          category: 'bed',
          description: 'Comfortable beds facing the flat-screen TV and refreshment counter.',
          position: [-1.68, 0.72, -1.25],
          cameraPosition: [0.35, 1.5, 1.15],
          photoUrl: '/images/lifestyle/suite-flagship.jpg',
        },
        {
          id: 'ed-vanity',
          label: 'Twin Wash Basin & Mirror',
          category: 'bath',
          description: 'Bright double sink counter with lit dressing mirror.',
          position: [2.38, 1.1, 0.52],
          cameraPosition: [1.18, 1.48, 0.52],
          photoUrl: '/images/lifestyle/suite-lounge.jpg',
        },
        {
          id: 'ed-bath',
          label: 'Bathtub & Glass Shower',
          category: 'bath',
          description: 'Clean attached bathroom with bathtub and enclosed rain shower.',
          position: [2.24, 0.72, -2.05],
          cameraPosition: [1.35, 1.48, -0.78],
          photoUrl: '/images/family/family-bath.jpg',
        },
      ],
    },
  },
  {
    id: 'deluxe-balcony',
    name: 'Deluxe Garden Room',
    tagline: 'Featured 3D Room',
    pricePerNight: 4725,
    maxGuests: 3,
    sizeSqFt: 470,
    bedType: 'King Bed + Sofa',
    featured: true,
    heroImage: '/images/lifestyle/suite-lounge.jpg',
    description:
      'Generous garden-facing suite featuring a king bed, separate sofa sitting area, dining table, carved wardrobe, and interactive 3D walkthrough.',
    amenities: [
      'King Bed & Sofa',
      'Wooden Dining Table',
      'Garden-View Windows',
      'Carved Wardrobe',
    ],
    galleryImages: [
      { url: '/images/lifestyle/suite-lounge.jpg', caption: 'Open Living Space & Garden Windows' },
      { url: '/images/lifestyle/suite-flagship.jpg', caption: 'Handcrafted Timber Bed & Bedding' },
      { url: '/images/family/family-lounge.jpg', caption: 'Sitting Chairs, TV & Wardrobe' },
      { url: '/images/family/family-bath.jpg', caption: 'Whirlpool Tub & Shower Room' },
    ],
    virtualTour: {
      enabled: true,
      hasRealModel: true,
      model3dUrl: '/models/jungle_room.glb',
      hotspots: [],
    },
  },
  {
    id: 'family-suite',
    name: 'Family AC Room',
    tagline: 'Group & Family Stay',
    pricePerNight: 7875,
    maxGuests: 5,
    sizeSqFt: 540,
    bedType: 'Two Double Beds',
    heroImage: '/images/family/family-living.jpg',
    description:
      'Spacious multi-bed suite built for families up to 5 guests — pairing two double teak beds with a lounge sofa, bathtub, and complimentary pool entry.',
    amenities: [
      'Two Double Beds',
      'Family Sitting Space',
      'Free Swimming Pool Access',
      '24-Hour Room Service',
    ],
    galleryImages: [
      { url: '/images/family/family-living.jpg', caption: 'Two Double Beds & Spacious Sitting Area' },
      { url: '/images/lifestyle/suite-flagship.jpg', caption: 'Carved Wooden Beds & Fresh Linens' },
      { url: '/images/family/family-lounge.jpg', caption: 'Family Sitting Chairs & TV Console' },
      { url: '/images/family/family-bath.jpg', caption: 'Whirlpool Bathtub & Glass Shower' },
    ],
    virtualTour: {
      enabled: false,
      hasRealModel: false,
      hotspots: [
        {
          id: 'fs-bed',
          label: 'Master & Family Beds',
          category: 'bed',
          description: 'Spacious multi-bed sleeping arrangement for up to 5 guests.',
          position: [-2.1, 0.85, -0.2],
          photoUrl: '/images/family/family-living.jpg',
        },
        {
          id: 'fs-lounge',
          label: 'Family Sitting Area',
          category: 'amenity',
          description: 'Comfortable seating area for tea, Saffron room dining, and conversation.',
          position: [1.6, 0.85, 0.7],
          photoUrl: '/images/family/family-lounge.jpg',
        },
      ],
    },
  },
];

export const ROOMS_STORAGE_KEY = 'hotel_amil_rooms_v8';

export function loadStoredRooms(): Room[] {
  try {
    const raw = localStorage.getItem(ROOMS_STORAGE_KEY);
    if (!raw) return INITIAL_ROOMS;
    const parsed = JSON.parse(raw) as Room[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ROOMS;
  } catch {
    return INITIAL_ROOMS;
  }
}

export function saveStoredRooms(rooms: Room[]): void {
  try {
    localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(rooms));
  } catch {
    // Ignore storage quota errors
  }
}

export interface SaffronMenuEntry {
  name: string;
  desc: string;
  price: string;
}

export interface SaffronWizardSlide {
  id: string;
  tabLabel: string;
  title: string;
  hours: string;
  themeClass: 'slide-theme-morning' | 'slide-theme-chettinad' | 'slide-theme-coastal';
  animClass: 'anim-glide-right' | 'anim-rise-soft' | 'anim-tilt-in';
  heroImage: string;
  intro: string;
  items: SaffronMenuEntry[];
}

export const SAFFRON_WIZARD_SLIDES: SaffronWizardSlide[] = [
  {
    id: 'breakfast-bakery',
    tabLabel: 'Breakfast & Bakery',
    title: 'Morning Tiffin & Bakery',
    hours: '7:30 AM – 10:30 AM · Bakery till 9:30 PM',
    themeClass: 'slide-theme-morning',
    animClass: 'anim-glide-right',
    heroImage: '/images/facilities/bakery-breads.jpg',
    intro:
      'Steaming South Indian tiffin plates served alongside oven-fresh breads, pastries, and filter coffee.',
    items: [
      {
        name: 'Signature Breakfast Combo',
        desc: 'Fresh juice, fruits, idly, dosa, vada, pongal, poori & filter coffee',
        price: '₹175',
      },
      {
        name: 'Ghee Roast, Podi Dosa & Pongal',
        desc: 'Crisp crepes and pepper pongal with coconut & tomato chutneys',
        price: '₹60 – ₹80',
      },
      {
        name: 'Cheesecakes, Croissants & Loaves',
        desc: 'Daily baguettes, focaccia, New York cheesecake & fresh-cream cakes',
        price: 'Bakery Counter',
      },
      {
        name: 'Evening Snacks & Filter Coffee',
        desc: 'Crispy pakoda (₹80), veg spring rolls (₹110), oven puffs & tea',
        price: '10:30 AM – 7:00 PM',
      },
    ],
  },
  {
    id: 'lunch-dinner',
    tabLabel: 'Meals & Tandoor',
    title: 'Chettinad Thali & Tandoor',
    hours: 'Lunch 12:30 – 3:30 PM · Dinner 7:00 – 10:30 PM',
    themeClass: 'slide-theme-chettinad',
    animClass: 'anim-rise-soft',
    heroImage: '/images/facilities/saffron-plated.jpg',
    intro:
      'Hearty midday Virudhunagar thalis, traditional country soups, and smoky clay-oven tandoor skewers.',
    items: [
      {
        name: 'Veg / Chicken / Mutton Thali',
        desc: 'Regional feast with gravies, rasam, poriyal, appalam & dessert',
        price: '₹199 – ₹333',
      },
      {
        name: 'Attukaal & Nattukozhi Soups',
        desc: 'Slow-simmered traditional peppercorn broths & sweet corn soup',
        price: '₹90 – ₹140',
      },
      {
        name: 'Malai Paneer Tikka & Kebabs',
        desc: 'Char-grilled cottage cheese in cardamom cream with mint dip',
        price: '₹300',
      },
      {
        name: 'Chettinad Curries & Butter Naan',
        desc: 'Fresh ground pepper gravies paired with naan, roti & pulao',
        price: 'À la carte',
      },
    ],
  },
  {
    id: 'seafood-grills',
    tabLabel: 'Seafood & Grills',
    title: 'Coastal Seafood & Grills',
    hours: '12:30 PM – 10:30 PM Daily',
    themeClass: 'slide-theme-coastal',
    animClass: 'anim-tilt-in',
    heroImage: '/images/facilities/saffron-seafood-kitchen.jpg',
    intro:
      'Tamil coast catch pan-seared with curry leaves alongside comforting Italian pastas and club sandwiches.',
    items: [
      {
        name: 'Vanjiram (Seer Fish) Tawa Fry',
        desc: 'Pan-seared coastal fillets marinated in turmeric, shallots & chilli',
        price: 'Seasonal',
      },
      {
        name: 'Nethili Fry, Prawns & Crab',
        desc: 'Crisp silver anchovies, garlic-pepper prawns & spiced crab specials',
        price: 'Seasonal',
      },
      {
        name: 'Penne Pasta (Alfredo / Red Sauce)',
        desc: 'Creamy Alfredo, spicy Arrabbiata or pink sauce (Veg / Chicken)',
        price: '₹170 – ₹200',
      },
      {
        name: 'Club Sandwiches, Burgers & Pizza',
        desc: 'Grilled sandwiches, chicken burgers, fish fingers & oven pizza',
        price: '₹90 – ₹170',
      },
    ],
  },
];

export interface AmilRoadPin {
  id: string;
  name: string;
  shortLabel: string;
  km: string;
  badgeTag: string;
  hours: string;
  oneLine: string;
  address: string;
  image: string;
  /** Pin position along curving NH-744 highway SVG (percentages 0-100) */
  x: number;
  y: number;
  mapsUrl: string;
  has3DTour?: boolean;
}

export interface NearbyHotspot {
  id: string;
  name: string;
  shortLabel: string;
  km: string;
  travelTime: string;
  noteFromHotel: string;
  image: string;
  mapsUrl: string;
  /** Optional index along the smooth NH-744 highway curve */
  onRoad?: boolean;
}

/** 5 prominent teardrop pins on the road — all spotlighting Hotel Amil's flagship campus & wings */
export const HOTEL_AMIL_ROAD_PINS: AmilRoadPin[] = [
  {
    id: 'amil-main-stay',
    name: 'Hotel Amil — Reception & Guest Wing',
    shortLabel: 'Hotel Amil Stay',
    km: '0 km',
    badgeTag: 'Main Block',
    hours: 'Open 24 Hours · Check-In 12:00 PM / Check-Out 11:00 AM',
    oneLine: 'Main 3-star stay wing with covered arrival portico, elevator floors, and 24-hour reception desk.',
    address: '259-A NH-744, Sundaranachiapuram, Rajapalayam – 626142',
    image: '/images/facilities/amil-building.jpg',
    x: 8,
    y: 62,
    mapsUrl: 'https://maps.google.com/?q=Hotel+Amil+Rajapalayam',
    has3DTour: true,
  },
  {
    id: 'amil-bakery-cafe',
    name: 'Hotel Amil — Bakery Frontage',
    shortLabel: 'Amil Bakery & Café',
    km: 'NH-744 Gate',
    badgeTag: 'Front Entrance',
    hours: '7:30 AM – 9:30 PM Daily',
    oneLine: 'Walk-in highway frontage bakery counter for fresh morning loaves, takeaway travel snacks, and cakes.',
    address: 'Main Gate Frontage, Hotel Amil Campus, Rajapalayam',
    image: '/images/facilities/bakery-counter.jpg',
    x: 20,
    y: 41,
    mapsUrl: 'https://maps.google.com/?q=Hotel+Amil+Rajapalayam',
    has3DTour: true,
  },
  {
    id: 'amil-saffron-bar',
    name: 'Hotel Amil — Dining & Bar Wing',
    shortLabel: 'Saffron & Kings Bar',
    km: 'Ground Floor',
    badgeTag: 'Food & Drinks',
    hours: 'Saffron 7:30 AM – 10:30 PM · Kings Bar 12:00 PM – 11:00 PM',
    oneLine: 'Ground-floor hospitality wing linking Saffron family dining hall directly with Kings Bar.',
    address: 'Ground Dining Block, Hotel Amil Campus, Rajapalayam',
    image: '/images/facilities/bar-wide.jpg',
    x: 32,
    y: 36,
    mapsUrl: 'https://maps.google.com/?q=Hotel+Amil+Rajapalayam',
    has3DTour: true,
  },
  {
    id: 'amil-banquet-hall',
    name: 'Hotel Amil — Celebrations & Event Wing',
    shortLabel: 'Amil Banquet Hall',
    km: 'Events Wing',
    badgeTag: 'Functions',
    hours: '7:00 AM – 11:00 PM Daily · 50–60+ Guests',
    oneLine: 'Dedicated event hall wing with coach parking for engagements, milestone dinners, and boardrooms.',
    address: 'Event Floor, Hotel Amil Campus, Rajapalayam – 626142',
    image: '/images/lifestyle/banquet-hall.jpg',
    x: 44,
    y: 55,
    mapsUrl: 'https://maps.google.com/?q=Hotel+Amil+Rajapalayam',
    has3DTour: true,
  },
  {
    id: 'amil-pool-spa',
    name: 'Hotel Amil — Pool Courtyard',
    shortLabel: 'Pool & Relaxation',
    km: 'Garden Lawn',
    badgeTag: 'Courtyard Pool',
    hours: '7:00 AM – 8:00 PM Daily · Free for Stay Guests',
    oneLine: 'Quiet inner courtyard overlooking palm lawns and Western Ghats breezes away from main road noise.',
    address: 'Garden Courtyard, Hotel Amil Campus, Rajapalayam',
    image: '/images/facilities/pool-daylight.jpg',
    x: 56,
    y: 67,
    mapsUrl: 'https://maps.google.com/?q=Hotel+Amil+Rajapalayam',
    has3DTour: true,
  },
];

/** Nearby hotspots displayed with location photo pins & anchored back to Hotel Amil's popup */
export const NEARBY_HOTSPOTS_FROM_AMIL: NearbyHotspot[] = [
  {
    id: 'near-railway',
    name: 'Rajapalayam Railway Station',
    shortLabel: 'Railway Stn',
    km: '4 km',
    travelTime: '8 mins drive',
    noteFromHotel: 'Just 8 minutes via Tenkasi Main Road with cab pickup arranged on request.',
    image: '/images/facilities/parking-porch.jpg',
    mapsUrl: 'https://maps.google.com/?q=Rajapalayam+Railway+Station',
    onRoad: true,
  },
  {
    id: 'near-ayyanar',
    name: 'Ayyanar Kovil & Forest Falls',
    shortLabel: 'Ayyanar Kovil',
    km: '15 km',
    travelTime: '20 mins West',
    noteFromHotel: 'Scenic Western Ghats forest shrine and river falls reached in 20 minutes from our gate.',
    image: '/images/hotspots/ayyanar-falls.jpg',
    mapsUrl: 'https://maps.google.com/?q=Ayyanar+Falls+Rajapalayam',
    onRoad: true,
  },
  {
    id: 'near-andal',
    name: 'Srivilliputhur Andal Temple',
    shortLabel: 'Andal Temple',
    km: '15 km',
    travelTime: '18 mins NE',
    noteFromHotel: 'Direct 18-minute drive north-east along NH-744 to Tamil Nadu’s 192-ft temple tower.',
    image: '/images/hotspots/andal-temple.jpg',
    mapsUrl: 'https://maps.google.com/?q=Srivilliputhur+Andal+Temple',
    onRoad: true,
  },
  {
    id: 'near-sathuragiri',
    name: 'Sathuragiri & Squirrel Sanctuary',
    shortLabel: 'Sathuragiri',
    km: '23 km',
    travelTime: '30 mins North',
    noteFromHotel: 'Quick 30-minute early morning drive north to the Thaniparai hill trailhead.',
    image: '/images/hotspots/sathuragiri-hills.jpg',
    mapsUrl: 'https://maps.google.com/?q=Grizzled+Squirrel+Wildlife+Sanctuary',
  },
  {
    id: 'near-courtallam',
    name: 'Courtallam (Kutralam) Falls',
    shortLabel: 'Courtallam',
    km: '68 km',
    travelTime: '1 hr 15 min SW',
    noteFromHotel: 'Straight south-west run down NH-744 leading to Courtallam’s seasonal waterfalls.',
    image: '/images/hotspots/courtallam-falls.jpg',
    mapsUrl: 'https://maps.google.com/?q=Courtallam+Main+Falls',
  },
];

export const GHATS_DESTINATIONS = NEARBY_HOTSPOTS_FROM_AMIL.map((s) => ({
  distance: s.km,
  time: s.travelTime,
  name: s.name,
  desc: s.noteFromHotel,
}));

export interface CollagePhotoSlide {
  stepLabel: string;
  roleTag: string;
  url: string;
  caption: string;
  slideTitle: string;
  city: string;
  openingHours: string;
  slideDetails: string;
}

export interface TravelCollageFrame {
  id: string;
  title: string;
  distance: string;
  mapsUrl: string;
  /** 3 full-width animated wizard slides inside each card (total 12 distinct content slides across 4 cards) */
  slides: [CollagePhotoSlide, CollagePhotoSlide, CollagePhotoSlide];
}

/** 4 Full-Width 3-Slide Story Cards (concise, non-numbered role badges, zero repetition) */
export const TRAVEL_COLLAGE_FRAMES: TravelCollageFrame[] = [
  {
    id: 'andal-bakery-trail',
    title: 'Amil Bakery & Srivilliputhur Andal Temple',
    distance: '15 km · 18 mins NE via NH-744',
    mapsUrl: 'https://maps.google.com/?q=Srivilliputhur+Andal+Temple',
    slides: [
      {
        stepLabel: 'Hotel Building',
        roleTag: 'Hotel Amil Campus',
        url: '/images/facilities/amil-building.jpg',
        caption: 'Hotel Amil Main Facade (NH-744)',
        slideTitle: 'Hotel Amil Main Building',
        city: 'Rajapalayam · NH-744',
        openingHours: 'Open 24 Hours · Reception',
        slideDetails:
          'Direct highway frontage with palm gardens and instant departure access for morning temple circuits across Virudhunagar.',
      },
      {
        stepLabel: 'Amil Bakery',
        roleTag: 'Bakery Highlight',
        url: '/images/facilities/bakery-counter.jpg',
        caption: 'Amil Bakery Breads & Cakes',
        slideTitle: 'Amil Bakery Patisserie',
        city: 'Rajapalayam Front Gate',
        openingHours: '7:30 AM – 9:30 PM Daily',
        slideDetails:
          'Pick up fresh butter croissants, sourdough loaves, cheesecake slices, or local palkova travel hampers before setting off.',
      },
      {
        stepLabel: 'Andal Temple',
        roleTag: 'Heritage Temple',
        url: '/images/hotspots/andal-temple.jpg',
        caption: 'Srivilliputhur Andal Temple Gopuram',
        slideTitle: 'Srivilliputhur Andal Temple',
        city: 'Srivilliputhur, Virudhunagar',
        openingHours: '6:00 AM – 1:00 PM & 4:00 PM – 9:00 PM',
        slideDetails:
          'Admire the 192-foot 11-tier Dravidian gopuram and mirror hall just 18 minutes north-east. Morning darshan before 10:30 AM is ideal.',
      },
    ],
  },
  {
    id: 'ayyanar-stays-trail',
    title: 'Carved AC Stays & Ayyanar Kovil Falls',
    distance: '15 km · 20 mins West',
    mapsUrl: 'https://maps.google.com/?q=Ayyanar+Falls+Rajapalayam',
    slides: [
      {
        stepLabel: 'Hotel Porch',
        roleTag: 'Arrival Portico',
        url: '/images/facilities/parking-porch.jpg',
        caption: 'Hotel Amil Portico & Car Porch',
        slideTitle: 'Arrival Portico & Cab Desk',
        city: 'Rajapalayam · Main Gate',
        openingHours: 'Open 24 Hours · Valet Entry',
        slideDetails:
          'Pull under the shaded timber porch for luggage help or arrange an early morning cab directly toward the Ayyanar forest hills.',
      },
      {
        stepLabel: 'AC Rooms',
        roleTag: 'Timber Suites',
        url: '/images/lifestyle/suite-flagship.jpg',
        caption: 'Carved Wooden AC Guest Room',
        slideTitle: 'Handcrafted Timber Stay Wing',
        city: 'Rajapalayam Stay Wing',
        openingHours: '24-Hour Hot Water & Wi-Fi',
        slideDetails:
          'Cool marble floors, warm reading lamps, and attached rain showers offer deep comfort right after forest hikes and waterfall swims.',
      },
      {
        stepLabel: 'Ayyanar Falls',
        roleTag: 'Forest Waterfall',
        url: '/images/hotspots/ayyanar-falls.jpg',
        caption: 'Ayyanar Kovil Shrine & Waterfall',
        slideTitle: 'Ayyanar Kovil & Forest Falls',
        city: 'Rajapalayam Hills, Virudhunagar',
        openingHours: '6:00 AM – 5:00 PM Daily',
        slideDetails:
          'An ancient riverside shrine framed by rocky cascades inside lush forest hills. Wear gripping footwear during monsoon flow months.',
      },
    ],
  },
  {
    id: 'courtallam-saffron-trail',
    title: 'Saffron Chettinad Meals & Courtallam Falls',
    distance: '68 km · ~1 hr 15 min SW',
    mapsUrl: 'https://maps.google.com/?q=Courtallam+Main+Falls',
    slides: [
      {
        stepLabel: 'Saffron Hall',
        roleTag: 'Restaurant Wing',
        url: '/images/lifestyle/saffron-dining.jpg',
        caption: 'Saffron Restaurant Interior',
        slideTitle: 'Saffron Family Dining Hall',
        city: 'Rajapalayam Dining Block',
        openingHours: '7:30 AM – 10:30 PM Daily',
        slideDetails:
          'Relax in spacious booth seating beneath brass lanterns for calm family breakfasts or celebratory dinners on the NH-744 highway.',
      },
      {
        stepLabel: 'Famous Food',
        roleTag: 'Chef Specialty',
        url: '/images/facilities/saffron-plated.jpg',
        caption: 'Signature Chettinad Feast & Fish Fry',
        slideTitle: 'Chettinad Feast & Tawa Fish',
        city: 'Saffron Kitchen',
        openingHours: 'Lunch 12:30 – 3:30 PM · Dinner 7:00 – 10:30 PM',
        slideDetails:
          'Stop along the Tenkasi road for freshly ground Virudhunagar pepper curries, clay-oven kebabs, and pan-seared Vanjiram tawa fry.',
      },
      {
        stepLabel: 'Courtallam',
        roleTag: 'Regional Falls',
        url: '/images/hotspots/courtallam-falls.jpg',
        caption: 'Courtallam Main & Five Falls',
        slideTitle: 'Courtallam Waterfalls',
        city: 'Courtallam (Kutralam), Tenkasi',
        openingHours: 'Open Daily (Peak Season: Jun–Sep)',
        slideDetails:
          'Famous mineral-rich spa falls south-west down NH-744, combining Main Falls, Five Falls, and Old Courtallam in a scenic half-day trip.',
      },
    ],
  },
  {
    id: 'sathuragiri-pool-trail',
    title: 'Poolside Comfort & Sathuragiri Hills Trek',
    distance: '23 km · 30 mins North',
    mapsUrl: 'https://maps.google.com/?q=Sathuragiri+Hills+Thaniparai',
    slides: [
      {
        stepLabel: 'Outdoor Pool',
        roleTag: 'Courtyard Pool',
        url: '/images/facilities/pool-daylight.jpg',
        caption: 'Filtered Outdoor Swimming Pool',
        slideTitle: 'Foothill Swimming Courtyard',
        city: 'Rajapalayam · Garden Lawn',
        openingHours: '7:00 AM – 8:00 PM Daily',
        slideDetails:
          'Unwind in palm-fringed filtered waters facing the Western Ghats ridge — complimentary loungers and fresh cotton towels await guests.',
      },
      {
        stepLabel: 'Family Rooms',
        roleTag: 'Pilgrim & Group Stay',
        url: '/images/family/family-living.jpg',
        caption: 'Family Multi-Bed AC Group Room',
        slideTitle: 'Multi-Bed Family Accommodations',
        city: 'Rajapalayam Stay Wing',
        openingHours: 'Open 24 Hours · Up to 5 Guests',
        slideDetails:
          'Extra-wide beds and shared sofa space ideal for pilgrimage groups preparing for pre-dawn departures toward Watrap and Thaniparai.',
      },
      {
        stepLabel: 'Sathuragiri',
        roleTag: 'Hill Shrine Trek',
        url: '/images/hotspots/sathuragiri-hills.jpg',
        caption: 'Sathuragiri Mountain Forest Trail',
        slideTitle: 'Sathuragiri Sundara Mahalingam',
        city: 'Thaniparai (Watrap), Virudhunagar',
        openingHours: 'Trek Entry 6:00 AM – 10:00 AM',
        slideDetails:
          'Sacred Siddhar forest trek 30 minutes north via Watrap. Gate opens on Amavasya, Pournami, and Pradosham days (return before 4:00 PM).',
      },
    ],
  },
];
