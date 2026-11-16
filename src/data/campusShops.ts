export type ShopCategory = 'all' | 'snacks' | 'meals' | 'beverages';

export interface ShopMenuItem {
  id: string;
  name: string;
  priceInr: number;
  category: Exclude<ShopCategory, 'all'>;
  description?: string;
  tags: string[];
  /** Keywords that pin this dish as a #1 Sponsored result in search */
  sponsoredKeywords?: string[];
}

export interface CampusShop {
  id: string;
  name: string;
  location: string;
  timings: string;
  tagline: string;
  cuisines: string;
  heroImage: string;
  /** Local minutes from 00:00 (e.g. 9*60 = 540). Supports overnight closeMin > 1440 (e.g. 25*60+30 = 01:30 AM) */
  openMin: number;
  closeMin: number;
  offerText?: string;
  isFeaturedListing?: boolean;
  isSample?: boolean;
  contactUrl?: string;
  upiId?: string;
  menu: ShopMenuItem[];
}

export interface ShopSearchHit {
  shop: CampusShop;
  item: ShopMenuItem;
  isSponsored: boolean;
}

export function isShopOpenNow(shop: CampusShop, now: Date = new Date()): boolean {
  if (typeof shop.openMin !== 'number' || typeof shop.closeMin !== 'number') {
    return true;
  }
  const nowMin = now.getHours() * 60 + now.getMinutes();
  if (shop.closeMin > 1440) {
    const wrappedClose = shop.closeMin - 1440;
    return nowMin >= shop.openMin || nowMin < wrappedClose;
  }
  return nowMin >= shop.openMin && nowMin < shop.closeMin;
}

export function getShopOpeningLabel(shop: CampusShop): string {
  const startPart = shop.timings.split('–')[0]?.trim() || shop.timings;
  return `Opens at ${startPart}`;
}

/**
 * 5 synthetic campus shop datasets (labeled Sample in UI) for demoing
 * Campus Food browsing, live open/closed states, and sponsored keyword search.
 */
export const SAMPLE_CAMPUS_SHOPS: CampusShop[] = [
  {
    id: 'shop-spice-junction',
    name: 'Campus Spice Junction',
    location: 'Academic Block Food Court · Stall 2',
    timings: '09:00 AM – 10:30 PM',
    tagline: 'Dum biryani, tikka rolls, chole bhature & north Indian thalis',
    cuisines: 'Biryani · North Indian · Rolls',
    heroImage: '/dishes/biryani.webp',
    openMin: 9 * 60,
    closeMin: 22 * 60 + 30,
    offerText: 'Student Combo: Biryani + Chaas at ₹135',
    isFeaturedListing: true,
    isSample: true,
    menu: [
      {
        id: 'sj-biryani',
        name: 'Hyderabadi Veg Dum Biryani',
        priceInr: 120,
        category: 'meals',
        description: 'Served with mirchi ka salan and boondi raita',
        tags: ['biryani', 'rice', 'lunch', 'dinner', 'spicy'],
        sponsoredKeywords: ['biryani', 'veg biryani', 'rice'],
      },
      {
        id: 'sj-paneer-roll',
        name: 'Double Paneer Tikka Roll',
        priceInr: 90,
        category: 'meals',
        description: 'Charred paneer, mint chutney, crisp laccha onion',
        tags: ['paneer', 'roll', 'wrap', 'lunch', 'dinner'],
        sponsoredKeywords: ['paneer', 'roll'],
      },
      {
        id: 'sj-chhole-bhature',
        name: 'Amritsari Chhole Bhature',
        priceInr: 80,
        category: 'meals',
        description: '2 fluffy bhaturas, pindi chhole & pickled onion',
        tags: ['chhole', 'bhature', 'breakfast', 'lunch'],
      },
      {
        id: 'sj-dal-bowl',
        name: 'Dal Makhni & Jeera Rice Bowl',
        priceInr: 110,
        category: 'meals',
        description: 'Slow-cooked creamy dal makhni over fragrant jeera rice',
        tags: ['dal', 'dal makhni', 'rice', 'lunch', 'dinner'],
      },
      {
        id: 'sj-kadai-thali',
        name: 'Mini Paneer Kadai Meal Box',
        priceInr: 140,
        category: 'meals',
        description: 'Kadai paneer, 3 butter rotis, dal & salad',
        tags: ['paneer', 'thali', 'roti', 'dinner'],
      },
      {
        id: 'sj-chaas',
        name: 'Roasted Jeera Masala Chaas',
        priceInr: 25,
        category: 'beverages',
        description: 'Chilled spiced buttermilk',
        tags: ['chaas', 'buttermilk', 'drinks', 'beverages'],
      },
    ],
  },
  {
    id: 'shop-chai-sutta-corner',
    name: 'Hostel Gate Chai & Snacks',
    location: 'Boys Hostel 3 Gate · Kiosk 1',
    timings: '06:00 AM – 01:30 AM',
    tagline: 'Crispy samosas, kulhad chai, bun maska & late-night Maggi',
    cuisines: 'Chai · Samosa · Maggi',
    heroImage: '/dishes/samosa-kachouri.webp',
    openMin: 6 * 60,
    closeMin: 25 * 60 + 30,
    offerText: 'Morning Combo: Kulhad Chai + Bun Maska ₹50',
    isFeaturedListing: true,
    isSample: true,
    menu: [
      {
        id: 'hc-samosa',
        name: 'Crispy Punjabi Samosa (2 pcs)',
        priceInr: 30,
        category: 'snacks',
        description: 'Served hot with green mint & sweet tamarind chutney',
        tags: ['samosa', 'snacks', 'evening', 'aloo'],
        sponsoredKeywords: ['samosa', 'snacks'],
      },
      {
        id: 'hc-kulhad-chai',
        name: 'Adrak Elaichi Kulhad Chai',
        priceInr: 20,
        category: 'beverages',
        description: 'Fresh ginger-cardamom milk tea in clay kulhad',
        tags: ['chai', 'tea', 'coffee', 'beverages'],
        sponsoredKeywords: ['chai', 'tea'],
      },
      {
        id: 'hc-cheese-maggi',
        name: 'Tadka Cheese Maggi',
        priceInr: 55,
        category: 'snacks',
        description: 'Veggies, butter tadka & melted cheddar',
        tags: ['maggi', 'noodles', 'late night', 'snacks'],
        sponsoredKeywords: ['maggi'],
      },
      {
        id: 'hc-bun-maska',
        name: 'Toasted Bun Maska & Jam',
        priceInr: 35,
        category: 'snacks',
        description: 'Soft sweet bun with generous Amul butter & fruit jam',
        tags: ['bun', 'bread', 'breakfast', 'snacks'],
      },
      {
        id: 'hc-bread-pakoda',
        name: 'Stuffed Paneer Bread Pakoda',
        priceInr: 35,
        category: 'snacks',
        description: 'Crispy besan-crusted bread pakoda with chutney',
        tags: ['pakoda', 'bread pakoda', 'snacks'],
      },
      {
        id: 'hc-vada-pav',
        name: 'Mumbai Classic Vada Pav',
        priceInr: 35,
        category: 'snacks',
        description: 'Spicy batata vada with dry garlic chutney & fried chilli',
        tags: ['vada pav', 'snacks', 'evening'],
      },
    ],
  },
  {
    id: 'shop-south-express',
    name: 'Dosa & Idli Express',
    location: 'Central Plaza · Counter 5',
    timings: '08:00 AM – 09:00 PM',
    tagline: 'Ghee roast dosas, steamed idli vada & Madras filter coffee',
    cuisines: 'South Indian · Dosa · Filter Coffee',
    heroImage: '/dishes/masala-dosa.webp',
    openMin: 8 * 60,
    closeMin: 21 * 60,
    offerText: 'All Breakfast Combos starting at ₹50',
    isSample: true,
    menu: [
      {
        id: 'se-masala-dosa',
        name: 'Ghee Masala Dosa',
        priceInr: 75,
        category: 'meals',
        description: 'Crispy golden dosa with potato masala, sambhar & 2 chutneys',
        tags: ['dosa', 'south indian', 'breakfast', 'lunch'],
        sponsoredKeywords: ['dosa'],
      },
      {
        id: 'se-idli',
        name: 'Steamed Idli Vada Combo',
        priceInr: 50,
        category: 'meals',
        description: '2 soft idlis + 1 crispy medu vada with hot sambhar',
        tags: ['idli', 'vada', 'sambhar', 'south indian'],
      },
      {
        id: 'se-uttapam',
        name: 'Onion Tomato Rava Uttapam',
        priceInr: 80,
        category: 'meals',
        description: 'Thick crispy uttapam topped with fresh veggies & podi',
        tags: ['uttapam', 'utthapam', 'south indian', 'breakfast'],
      },
      {
        id: 'se-paneer-dosa',
        name: 'Mysore Paneer Masala Dosa',
        priceInr: 95,
        category: 'meals',
        description: 'Fiery Mysore red chutney spread with grated paneer',
        tags: ['dosa', 'paneer', 'south indian', 'dinner'],
      },
      {
        id: 'se-curd-rice',
        name: 'Tempered Curd Rice Bowl',
        priceInr: 60,
        category: 'meals',
        description: 'Cooling yogurt rice with mustard-curry leaf tadka & pomegranate',
        tags: ['curd rice', 'rice', 'south indian', 'light'],
      },
      {
        id: 'se-filter-coffee',
        name: 'Madras Filter Coffee',
        priceInr: 30,
        category: 'beverages',
        description: 'Traditional frothy decoction coffee in steel davara',
        tags: ['coffee', 'filter coffee', 'beverages'],
      },
    ],
  },
  {
    id: 'shop-momo-hub',
    name: 'Night Owl Momo & Shake Bar',
    location: 'Night Canteen · Hostel Lane',
    timings: '05:00 PM – 02:00 AM',
    tagline: 'Steamed & kurkure momos, hakka noodles & thick cold coffee',
    cuisines: 'Momos · Chinese · Cold Coffee',
    heroImage: '/dishes/momos.webp',
    openMin: 17 * 60,
    closeMin: 26 * 60,
    offerText: 'Late-Night Special: Momos + Cold Coffee ₹139',
    isSample: true,
    menu: [
      {
        id: 'mh-momos',
        name: 'Steamed Paneer Momos (8 pcs)',
        priceInr: 80,
        category: 'snacks',
        description: 'With fiery red chilli-garlic chutney & mayo',
        tags: ['momos', 'paneer', 'snacks', 'night'],
        sponsoredKeywords: ['momos'],
      },
      {
        id: 'mh-kurkure-momos',
        name: 'Crunchy Kurkure Veg Momos (8 pcs)',
        priceInr: 95,
        category: 'snacks',
        description: 'Extra-crispy cornflake crust with schezwan dip',
        tags: ['momos', 'crispy', 'snacks', 'night'],
      },
      {
        id: 'mh-noodles',
        name: 'Chilli Garlic Hakka Noodles',
        priceInr: 90,
        category: 'meals',
        description: 'Wok-tossed noodles with bell peppers & burnt garlic',
        tags: ['noodles', 'hakka noodles', 'chinese', 'dinner'],
      },
      {
        id: 'mh-spring-roll',
        name: 'Crispy Veg Spring Rolls (4 pcs)',
        priceInr: 75,
        category: 'snacks',
        description: 'Golden rolls stuffed with spiced cabbage & noodles',
        tags: ['spring roll', 'snacks', 'chinese'],
      },
      {
        id: 'mh-cold-coffee',
        name: 'Thick Oreo Cold Coffee',
        priceInr: 70,
        category: 'beverages',
        description: 'Blended espresso, vanilla ice cream & crushed Oreo',
        tags: ['cold coffee', 'coffee', 'shake', 'beverages'],
        sponsoredKeywords: ['cold coffee', 'coffee'],
      },
      {
        id: 'mh-brownie-shake',
        name: 'Dark Chocolate Brownie Shake',
        priceInr: 95,
        category: 'beverages',
        description: 'Thick fudge brownie milkshake',
        tags: ['shake', 'chocolate', 'brownie', 'beverages'],
      },
    ],
  },
  {
    id: 'shop-campus-grill',
    name: 'Campus Grill & Sandwich Co.',
    location: 'Library Lawn · Kiosk 4',
    timings: '08:30 AM – 10:00 PM',
    tagline: 'Grilled sandwiches, burgers, peri-peri fries & fresh juices',
    cuisines: 'Sandwiches · Burgers · Juices',
    heroImage: '/dishes/peri-peri-fries.webp',
    openMin: 8 * 60 + 30,
    closeMin: 22 * 60,
    offerText: 'Items starting at ₹50 · Freshly Grilled',
    isSample: true,
    menu: [
      {
        id: 'cg-burger',
        name: 'Crispy Aloo Tikki Cheese Burger',
        priceInr: 65,
        category: 'snacks',
        description: 'Toasted brioche bun, herb patty, cheese slice & chipotle sauce',
        tags: ['burger', 'snacks', 'lunch', 'evening'],
        sponsoredKeywords: ['burger'],
      },
      {
        id: 'cg-sandwich',
        name: 'Bombay Cheese Grilled Sandwich',
        priceInr: 70,
        category: 'snacks',
        description: '3-layer jumbo toast with mint chutney, veggies & mozzarella',
        tags: ['sandwich', 'grilled sandwich', 'snacks', 'breakfast'],
        sponsoredKeywords: ['sandwich'],
      },
      {
        id: 'cg-fries',
        name: 'Peri Peri Loaded Fries',
        priceInr: 80,
        category: 'snacks',
        description: 'Crispy salted fries tossed in peri-peri spice + cheese drizzle',
        tags: ['fries', 'peri peri', 'snacks'],
      },
      {
        id: 'cg-paneer-sub',
        name: 'Roasted Paneer & Corn Sub',
        priceInr: 105,
        category: 'meals',
        description: 'Foot-long toasted garlic sub with herb paneer & sweet corn',
        tags: ['sub', 'paneer', 'lunch', 'dinner'],
      },
      {
        id: 'cg-protein-bowl',
        name: 'Sprouts, Corn & Paneer Salad Bowl',
        priceInr: 110,
        category: 'meals',
        description: 'High-protein grilled paneer, moong sprouts & lemon-herb dressing',
        tags: ['salad', 'healthy', 'sprouts', 'paneer', 'protein'],
      },
      {
        id: 'cg-juice',
        name: 'Fresh Watermelon Mint Cooler',
        priceInr: 50,
        category: 'beverages',
        description: 'Cold-pressed watermelon with black salt & fresh mint',
        tags: ['juice', 'watermelon', 'healthy', 'beverages'],
      },
    ],
  },
];
