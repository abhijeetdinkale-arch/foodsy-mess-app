export type WeekNumber = 1 | 2;
export type DayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday, 6 = Saturday
export type MealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';
export type SeasonKey = 'aug-oct' | 'nov-feb' | 'mar-may';

export type DishCategory =
  | 'north'
  | 'south'
  | 'bread'
  | 'dal'
  | 'rice'
  | 'raita'
  | 'snack'
  | 'beverage'
  | 'healthy'
  | 'sweet'
  | 'salad'
  | 'fruit';

export interface MenuDish {
  id: string;
  name: string;
  role: string;
  section: string; // Tab grouping inside the plate inspector
  category: DishCategory;
  accompaniment?: string;
  isSeasonal?: boolean;
  seasonalNote?: string;
  isNoteAdjusted?: boolean;
}

export interface DayMealPlan {
  mealType: MealType;
  label: string;
  timingWorking: string;
  timingSunday: string;
  headline: string;
  summary: string;
  dishes: MenuDish[];
  sections: string[];
}

export interface MessServiceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  requiresUMS: boolean;
  winterOnly?: boolean;
  cashOnly?: boolean;
  iconKey: 'soft' | 'packed' | 'lunchbox' | 'satvik' | 'warmwater' | 'cafe';
}

export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const SEASONS: { key: SeasonKey; label: string; months: string }[] = [
  { key: 'aug-oct', label: 'Aug–Oct', months: 'Monsoon / Early Autumn' },
  { key: 'nov-feb', label: 'Nov–Feb', months: 'Winter Menu' },
  { key: 'mar-may', label: 'Mar–May', months: 'Summer Menu' },
];

export const MEAL_TIMINGS: Record<
  MealType,
  {
    label: string;
    working: string;
    sunday: string;
    startWorkMin: number;
    endWorkMin: number;
    startSunMin: number;
    endSunMin: number;
  }
> = {
  breakfast: {
    label: 'Breakfast',
    working: '07:30 AM – 09:30 AM',
    sunday: '08:00 AM – 10:00 AM',
    startWorkMin: 7 * 60 + 30,
    endWorkMin: 9 * 60 + 30,
    startSunMin: 8 * 60,
    endSunMin: 10 * 60,
  },
  lunch: {
    label: 'Lunch',
    working: '11:30 AM – 03:00 PM',
    sunday: '12:30 PM – 03:00 PM',
    startWorkMin: 11 * 60 + 30,
    endWorkMin: 15 * 60,
    startSunMin: 12 * 60 + 30,
    endSunMin: 15 * 60,
  },
  snacks: {
    label: 'Evening Snacks',
    working: '05:00 PM – 06:30 PM',
    sunday: '05:00 PM – 06:30 PM',
    startWorkMin: 17 * 60,
    endWorkMin: 18 * 60 + 30,
    startSunMin: 17 * 60,
    endSunMin: 18 * 60 + 30,
  },
  dinner: {
    label: 'Dinner',
    working: '07:30 PM – 09:30 PM',
    sunday: '07:30 PM – 09:30 PM',
    startWorkMin: 19 * 60 + 30,
    endWorkMin: 21 * 60 + 30,
    startSunMin: 19 * 60 + 30,
    endSunMin: 21 * 60 + 30,
  },
};

export const MESS_NOTES: string[] = [
  'This menu is approved through the Mess Student Representative Committee.',
  'The mess menu is flexible and subject to change periodically based on feedback from the Mess Student Representative Committee.',
  'In case of non-availability of a particular item, an alternate item will be cooked after informing DVCM and Warden.',
  'Drinks are served with snacks from April to September; from October to March, coffee is served instead.',
];

export const UMS_OPT_IN_STEPS: string[] = [
  'UMS Portal',
  'Administrative',
  'Residential Services',
  'Special Food Services',
  'Select preferred option(s) & submit',
];

export const MESS_SERVICES: MessServiceItem[] = [
  {
    id: 'soft-food',
    title: 'Soft Food Facility',
    subtitle: 'Recovery & comfort meals',
    description: 'Light, easy-to-digest khichdi and gentle meals prepared when you are unwell or recovering.',
    requiresUMS: true,
    iconKey: 'soft',
  },
  {
    id: 'packed-breakfast',
    title: 'Packed Breakfast Option',
    subtitle: 'Grab-and-go mornings',
    description: 'Quick packed breakfast boxes for early morning classes, labs, and busy exam schedules.',
    requiresUMS: true,
    iconKey: 'packed',
  },
  {
    id: 'lunch-box',
    title: 'Lunch Box Delivery',
    subtitle: 'Near academic blocks',
    description: 'Get your hot lunch tiffin delivered near academic blocks during packed afternoon schedules.',
    requiresUMS: true,
    iconKey: 'lunchbox',
  },
  {
    id: 'fasting-satvik',
    title: 'Fasting & Satvik Meals',
    subtitle: 'Fasting period specials',
    description: 'Specially prepared Satvik and vrat-friendly meals served during recognized fasting periods.',
    requiresUMS: false,
    iconKey: 'satvik',
  },
  {
    id: 'warm-water',
    title: 'Warm Water Facility',
    subtitle: 'Available during winters',
    description: 'Warm drinking water dispenser available inside the mess hall throughout the winter season.',
    requiresUMS: false,
    winterOnly: true,
    iconKey: 'warmwater',
  },
  {
    id: 'cafe-extras',
    title: 'Extra Milk & Fresh Fruits',
    subtitle: 'Available at Mess Café',
    description: 'Additional milk and fresh seasonal fruits can be purchased at the Mess Café on a cash basis.',
    requiresUMS: false,
    cashOnly: true,
    iconKey: 'cafe',
  },
];

// Seasonal Vegetables Lookup Table (100% matching Page 1 right-hand tables)
// Key format: `${cuisine}-${meal}-${week}-${dayIndex}`
type SeasonalMap = Record<string, Record<SeasonKey, string>>;

const SEASONAL_VEGETABLES: SeasonalMap = {
  // North Cuisine - Lunch
  'north-lunch-1-1': { 'aug-oct': 'Bhindi Masala', 'nov-feb': 'Jimikand Matar', 'mar-may': 'Aloo Beans' },
  'north-lunch-1-3': { 'aug-oct': 'Louki / Tori Lababdar', 'nov-feb': 'Shalgam Matar', 'mar-may': 'Ghia Kofta Curry' },
  'north-lunch-1-6': { 'aug-oct': 'Arbi Ajwaini Masala', 'nov-feb': 'Bengan Bhartha / Gobhi Gajar Matar', 'mar-may': 'Aloo Gobhi Adraki' },
  'north-lunch-2-1': { 'aug-oct': 'Bhindi Do Pyaza', 'nov-feb': 'Aloo Gobhi Matar', 'mar-may': 'Aloo Hara Pyaz' },
  'north-lunch-2-3': { 'aug-oct': 'Nutri Keema Matar', 'nov-feb': 'Aloo Methi', 'mar-may': 'Aloo Shimla Mirch' },
  // North Cuisine - Dinner
  'north-dinner-2-1': { 'aug-oct': 'Aloo Parwal / Shimla Mirch', 'nov-feb': 'Sarso Saag + Makairoti / Poori', 'mar-may': 'Karela Aloo Fry' },
  'north-dinner-2-5': { 'aug-oct': 'Bhindi Masala', 'nov-feb': 'Palak Corn / Chana', 'mar-may': 'Ghia Kofta Curry' },
  // South Cuisine - Lunch
  'south-lunch-1-4': { 'aug-oct': 'Mix Veg Poriyal', 'nov-feb': 'Beans Poriyal', 'mar-may': 'Drumstick Tomato' },
  'south-lunch-2-4': { 'aug-oct': 'Beans Tomato Aaloo Curry', 'nov-feb': 'Palak Corn + Makairoti / Poori', 'mar-may': 'Drumstick / Baigan Matar' },
  // South Cuisine - Dinner
  'south-dinner-1-0': { 'aug-oct': 'Zimikand Pulusu', 'nov-feb': 'Cauliflower Poriyal', 'mar-may': 'Kundru Masala' },
  'south-dinner-1-5': { 'aug-oct': 'Bhindi Pulusu', 'nov-feb': 'Chikkudukaya Curry', 'mar-may': 'Zimikand Pulusu' },
  'south-dinner-2-0': { 'aug-oct': 'Beans Poriyal', 'nov-feb': 'Cabbage Dum Fry with Chana Dal', 'mar-may': 'Kundru 65' },
  'south-dinner-2-6': { 'aug-oct': 'Arbi Pulusu', 'nov-feb': 'Turnip Peas Curry', 'mar-may': 'Beans Dum Fry' },
};

interface RawBreakfastDay {
  northItem: string;
  northAcc: string;
  secondItem: string;
  secondAcc: string;
  southItem: string;
  southAcc: string;
  healthy: string;
  bread: string;
  plainMilk: boolean;
  fruit: string;
}

interface RawLunchDay {
  southLentil: string;
  southVeg: string;
  southCarb: string;
  northLentil: string;
  northVeg: string;
  northCarb: string;
  curdRaita: string;
  bread: string;
  accompaniment: string;
}

interface RawSnacksDay {
  snack: string;
  accompaniment: string;
  beverage2: string; // Apr-Sep cold drink or Coffee
}

interface RawDinnerDay {
  southLentil: string;
  southVeg: string;
  southCarb: string;
  northLentil: string;
  northVeg: string;
  northCarb: string;
  bread: string;
  accompaniment: string;
  dessert: string;
}

interface RawDayData {
  week: WeekNumber;
  dayIndex: DayIndex;
  breakfast: RawBreakfastDay;
  lunch: RawLunchDay;
  snacks: RawSnacksDay;
  dinner: RawDinnerDay;
}

const RAW_MENU: RawDayData[] = [
  // ================= WEEK 1 =================
  {
    week: 1,
    dayIndex: 0, // Sunday 1
    breakfast: {
      northItem: 'Stuffed Mix Prantha',
      northAcc: 'Packed Curd',
      secondItem: 'Cold Sandwich',
      secondAcc: 'Tomato Ketchup',
      southItem: 'Mysore Bonda',
      southAcc: 'South Tomato Chutney',
      healthy: '-',
      bread: 'White Bread',
      plainMilk: true,
      fruit: '-',
    },
    lunch: {
      southLentil: 'Kara Kuzhambu',
      southVeg: 'Cabbage Poriyal',
      southCarb: 'Puliyodharai',
      northLentil: 'Pindi Chhole',
      northVeg: 'Aloo Pyaz Masaledar',
      northCarb: 'Plain Rice',
      curdRaita: 'Boondi Raita',
      bread: 'Roti and Bhatura',
      accompaniment: 'Pickled Salad',
    },
    snacks: {
      snack: 'Kulcha',
      accompaniment: 'Nutri Gravy',
      beverage2: 'Coffee',
    },
    dinner: {
      southLentil: 'Mysore Sambhar',
      southVeg: 'Seasonal Vegetable*',
      southCarb: 'Plain Rice',
      northLentil: 'Moong Chhilka Dal',
      northVeg: 'Matar Nutri',
      northCarb: 'Bhuna Onion Pulao',
      bread: 'Roti',
      accompaniment: 'Fryums',
      dessert: 'Gulab Jamun',
    },
  },
  {
    week: 1,
    dayIndex: 1, // Monday 1
    breakfast: {
      northItem: 'Aloo Prantha',
      northAcc: 'Pickle',
      secondItem: 'Veg. Stuffed Toast',
      secondAcc: 'Tomato Ketchup',
      southItem: 'Idli with Sambhar',
      southAcc: 'Coconut Chutney',
      healthy: 'Milk Dalia',
      bread: 'Brown Bread',
      plainMilk: false,
      fruit: '-',
    },
    lunch: {
      southLentil: 'Mudha Pappu',
      southVeg: 'Tomato Meal Maker',
      southCarb: 'Plain Rice',
      northLentil: 'Dal Milijuli',
      northVeg: 'Seasonal Vegetable*',
      northCarb: 'Veg Pulao',
      curdRaita: 'Plain Curd',
      bread: 'Roti',
      accompaniment: 'Fryums',
    },
    snacks: {
      snack: 'Bread Roll',
      accompaniment: 'Tomato Ketchup',
      beverage2: 'Lemon Water',
    },
    dinner: {
      southLentil: 'Majjiga Pulusu',
      southVeg: 'Donda Kaya Fry',
      southCarb: 'Soya Biryani',
      northLentil: 'Yellow Dal Fry',
      northVeg: 'Palak Paneer / Kadai Paneer',
      northCarb: 'Plain Rice',
      bread: 'Roti and Missi Roti',
      accompaniment: 'Green Salad',
      dessert: 'Semiya Kheer',
    },
  },
  {
    week: 1,
    dayIndex: 2, // Tuesday 1
    breakfast: {
      northItem: 'Poori',
      northAcc: 'Aloo Curry',
      secondItem: 'Black Chana Masala',
      secondAcc: 'Tomato Ketchup',
      southItem: 'Tomato Bath',
      southAcc: 'Peanut Chutney',
      healthy: '-',
      bread: 'White Bread',
      plainMilk: true,
      fruit: 'Banana',
    },
    lunch: {
      southLentil: 'Vankaya Curry',
      southVeg: 'Mor Kuzhambu',
      southCarb: 'Lemon Rice',
      northLentil: 'Rajma',
      northVeg: 'Mix Veg',
      northCarb: 'Plain Rice',
      curdRaita: 'Fruit Raita',
      bread: 'Roti',
      accompaniment: 'Green Salad',
    },
    snacks: {
      snack: 'Vada Pav',
      accompaniment: 'Tomato Ketchup',
      beverage2: 'Coffee',
    },
    dinner: {
      southLentil: 'Beerakaya Pappu',
      southVeg: 'Vada Curry',
      southCarb: 'Plain Rice',
      northLentil: 'Sabut Masoor Dal',
      northVeg: 'Mushroom Matar / Methi Malai Matar',
      northCarb: 'Veg Dum Biryani',
      bread: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Besan Burfi',
    },
  },
  {
    week: 1,
    dayIndex: 3, // Wednesday 1
    breakfast: {
      northItem: 'Kulcha (Toasted)',
      northAcc: 'Chana / Matar Gravy',
      secondItem: 'Vermicelli Upma',
      secondAcc: 'Tomato Ketchup',
      southItem: 'Mix Veg Utthapam',
      southAcc: 'Coconut Chutney',
      healthy: 'Vegetable Dalia',
      bread: 'Brown Bread',
      plainMilk: true,
      fruit: '-',
    },
    lunch: {
      southLentil: 'Tomato Pappu',
      southVeg: 'Veg 65 / Mirchi Bajji',
      southCarb: 'Bisi Belle Bath',
      northLentil: 'Yellow Dal Fry',
      northVeg: 'Seasonal Vegetable*',
      northCarb: 'Jeera Onion Pulao',
      curdRaita: 'Lauki Mint Raita',
      bread: 'Roti',
      accompaniment: 'Fryums',
    },
    snacks: {
      snack: 'Bombay Sandwich',
      accompaniment: 'Tomato Ketchup',
      beverage2: 'Rooh Afza',
    },
    dinner: {
      southLentil: 'Tamarind Rasam',
      southVeg: 'Potato Peas Poriyal',
      southCarb: 'Plain Rice',
      northLentil: 'Maah Ki Dal',
      northVeg: 'Aloo Bengan Chokha',
      northCarb: 'Jeera Rice',
      bread: 'Roti / Litti',
      accompaniment: 'Fryums',
      dessert: 'Rasgulla',
    },
  },
  {
    week: 1,
    dayIndex: 4, // Thursday 1
    breakfast: {
      northItem: 'Plain Prantha',
      northAcc: 'Aloo Bhujia',
      secondItem: 'Vegetable Macroni',
      secondAcc: 'Tomato Ketchup',
      southItem: 'Minapa Punugulu',
      southAcc: 'South Tomato Chutney',
      healthy: '-',
      bread: 'White Bread',
      plainMilk: true,
      fruit: '-',
    },
    lunch: {
      southLentil: 'Pachi Pulusu',
      southVeg: 'Seasonal Vegetable*',
      southCarb: 'Plain Rice',
      northLentil: 'Punjabi Kadhi Pakoda',
      northVeg: 'Aloo Matar Gravy',
      northCarb: 'Plain Rice',
      curdRaita: 'Majjiga Pulusu',
      bread: 'Roti',
      accompaniment: 'Green Salad',
    },
    snacks: {
      snack: 'Hakka Noodles',
      accompaniment: 'Tomato Ketchup',
      beverage2: 'Coffee',
    },
    dinner: {
      southLentil: 'Kandhi Pappu',
      southVeg: 'Meal Maker Curry',
      southCarb: 'Plain Rice',
      northLentil: 'Dal Palak',
      northVeg: 'Paneer Do Pyaza',
      northCarb: 'Matar Pulao',
      bread: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Moong Dal Halwa / Ice Cream',
    },
  },
  {
    week: 1,
    dayIndex: 5, // Friday 1
    breakfast: {
      northItem: 'Stuffed Mooli / Onion Prantha',
      northAcc: 'Packed Curd',
      secondItem: 'Aloo Bonda',
      secondAcc: 'Tomato Ketchup',
      southItem: 'Vegetable Rawa Upma',
      southAcc: 'Tomato Gojju',
      healthy: 'Mix Dal Sprouts',
      bread: 'Brown Bread',
      plainMilk: false,
      fruit: 'Mixed Cut Fruits',
    },
    lunch: {
      southLentil: 'Sambhar',
      southVeg: 'Bagara Baingan',
      southCarb: 'Plain Rice',
      northLentil: 'Black Chana',
      northVeg: 'Mix Veg Kofta',
      northCarb: 'Veg Pulao',
      curdRaita: 'Mix-Veg Raita',
      bread: 'Roti',
      accompaniment: 'Pickled Salad',
    },
    snacks: {
      snack: 'Bread Pakoda',
      accompaniment: 'Tomato Ketchup',
      beverage2: 'Aam Panna',
    },
    dinner: {
      southLentil: 'Tomato Rasam',
      southVeg: 'Seasonal Vegetable*',
      southCarb: 'Tomato Rice',
      northLentil: 'Arhar Dal',
      northVeg: 'Mix Veg',
      northCarb: 'Plain Rice',
      bread: 'Roti and Ajwain Roti',
      accompaniment: 'Fryums',
      dessert: 'Balushahi',
    },
  },
  {
    week: 1,
    dayIndex: 6, // Saturday 1
    breakfast: {
      northItem: 'Soya Paneer Prantha',
      northAcc: 'Pickle',
      secondItem: 'Indori Poha',
      secondAcc: 'Tomato Ketchup',
      southItem: 'Medu Vada with Sambhar',
      southAcc: 'Peanut Chutney',
      healthy: '-',
      bread: 'White Bread',
      plainMilk: true,
      fruit: '-',
    },
    lunch: {
      southLentil: 'Senaga Pappu',
      southVeg: 'Paruppu Urundai Kulambu',
      southCarb: 'Khuska',
      northLentil: 'Matar Paneer / Matar Mushroom',
      northVeg: 'Seasonal Vegetable*',
      northCarb: 'Plain Rice',
      curdRaita: 'Dahi Bhalla',
      bread: 'Roti',
      accompaniment: 'Green Salad and Imly Chutney',
    },
    snacks: {
      snack: 'Samosa',
      accompaniment: 'Tomato Ketchup',
      beverage2: 'Coffee',
    },
    dinner: {
      southLentil: 'Vengaya Sambhar (Onion)',
      southVeg: 'Artikai Vepudu',
      southCarb: 'Soya & Matar Dum Biryani',
      northLentil: 'Rajma',
      northVeg: 'Aloo Shimla',
      northCarb: 'Plain Rice',
      bread: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Kheer',
    },
  },

  // ================= WEEK 2 =================
  {
    week: 2,
    dayIndex: 0, // Sunday 2
    breakfast: {
      northItem: 'Stuffed Mix Prantha',
      northAcc: 'Pickle',
      secondItem: 'Mangalore Bajji',
      secondAcc: 'Coriander Coconut Chutney',
      southItem: 'Hot Pongal',
      southAcc: 'Vegetable Sambhar',
      healthy: '-',
      bread: 'Brown Bread',
      plainMilk: true,
      fruit: '-',
    },
    lunch: {
      southLentil: 'Garlic Pepper Rasam',
      southVeg: 'Gutti Vankaya',
      southCarb: 'Tomato Rice',
      northLentil: 'Pindi Chhole',
      northVeg: 'Khatta Meetha Petha',
      northCarb: 'Jeera Rice',
      curdRaita: 'Plain Curd',
      bread: 'Roti and Bhatura',
      accompaniment: 'Pickled Onion',
    },
    snacks: {
      snack: 'Veg Coleslaw Sandwich',
      accompaniment: 'Green Chutney',
      beverage2: 'Tang',
    },
    dinner: {
      southLentil: 'Thakkali Sambhar',
      southVeg: 'Seasonal Vegetable*',
      southCarb: 'Plain Rice',
      northLentil: 'Hari Moong Dal',
      northVeg: 'Nutri Chilly',
      northCarb: 'Veg Pulao',
      bread: 'Roti',
      accompaniment: 'Fryums',
      dessert: 'Suji Halwa',
    },
  },
  {
    week: 2,
    dayIndex: 1, // Monday 2
    breakfast: {
      northItem: 'Stuffed Aloo / Mooli Methi Prantha',
      northAcc: 'Packed Curd',
      secondItem: 'Vermicelli Upma',
      secondAcc: 'Tomato Ketchup',
      southItem: 'Minapa Punugulu',
      southAcc: 'South Tomato Chutney',
      healthy: 'Moong Sprouts',
      bread: 'White Bread',
      plainMilk: false,
      fruit: 'Banana',
    },
    lunch: {
      southLentil: 'Chamagadda Pulusu',
      southVeg: 'Vegetable Sagu',
      southCarb: 'Curd Rice',
      northLentil: 'Dal Makhni',
      northVeg: 'Seasonal Vegetable*',
      northCarb: 'Plain Rice',
      curdRaita: 'Cucumber / Ghiya Raita',
      bread: 'Roti',
      accompaniment: 'Green Salad',
    },
    snacks: {
      snack: 'Veg Bajji',
      accompaniment: 'Green Chutney',
      beverage2: 'Coffee',
    },
    dinner: {
      southLentil: 'Tomato Pappu',
      southVeg: 'Aloo Gadda Vepudu',
      southCarb: 'Chitranna Rice',
      northLentil: 'Yellow Moong Dal',
      northVeg: 'Seasonal Vegetable*',
      northCarb: 'Plain Rice',
      bread: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Coconut Laddu',
    },
  },
  {
    week: 2,
    dayIndex: 2, // Tuesday 2
    breakfast: {
      northItem: 'Plain Prantha',
      northAcc: 'Hing Jeera Aloo (Dry)',
      secondItem: 'Sweet Dalia',
      secondAcc: '-',
      southItem: 'Masala Vegetable Idli',
      southAcc: 'Coconut Chutney',
      healthy: '-',
      bread: 'Brown Bread',
      plainMilk: true,
      fruit: '-',
    },
    lunch: {
      southLentil: 'Drum Stick Sambhar',
      southVeg: 'Potato 65',
      southCarb: 'Coconut Rice',
      northLentil: 'Lobia Dal',
      northVeg: 'Mix Veg',
      northCarb: 'Plain Rice',
      curdRaita: 'Mix-Veg Raita',
      bread: 'Roti',
      accompaniment: 'Green Salad',
    },
    snacks: {
      snack: 'Bhel Poori',
      accompaniment: 'Imly Chutney',
      beverage2: 'Lemon Water',
    },
    dinner: {
      southLentil: 'Beerakaya Pappu',
      southVeg: 'Vegetable Kurma',
      southCarb: 'Hyderabadi Biryani',
      northLentil: 'Maah Chana Dal',
      northVeg: 'Paneer Butter Masala',
      northCarb: 'Plain Rice',
      bread: 'Roti and Spinach Roti',
      accompaniment: 'Fryums',
      dessert: 'Gulab Jamun',
    },
  },
  {
    week: 2,
    dayIndex: 3, // Wednesday 2
    breakfast: {
      northItem: 'Poori',
      northAcc: 'Aloo Chana Curry',
      secondItem: 'Cold Sandwich',
      secondAcc: 'Pickled Onion',
      southItem: 'Vegetable Rawa Upma',
      southAcc: 'Tomato Chutney',
      healthy: 'Soyaseed Sprouts',
      bread: 'White Bread',
      plainMilk: true,
      fruit: '-',
    },
    lunch: {
      southLentil: 'Tamarind Rasam',
      southVeg: 'Mushroom Chettinad Curry',
      southCarb: 'Pudina Rice',
      northLentil: 'Sabut Masoor Dal',
      northVeg: 'Seasonal Vegetable*',
      northCarb: 'Plain Rice',
      curdRaita: 'Boondi Raita',
      bread: 'Roti',
      accompaniment: 'Fryums',
    },
    snacks: {
      snack: 'Pav',
      accompaniment: 'Bhaji',
      beverage2: 'Coffee',
    },
    dinner: {
      southLentil: 'Pasi Paruppu Sambar',
      southVeg: 'Donda Kaya Fry',
      southCarb: 'Puliyodharai',
      northLentil: 'Rajma Rasila',
      northVeg: 'Aloo Matar Dry',
      northCarb: 'Veg Pulao',
      bread: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Besan Barfi',
    },
  },
  {
    week: 2,
    dayIndex: 4, // Thursday 2
    breakfast: {
      northItem: 'Missa Prantha',
      northAcc: 'Pickle',
      secondItem: 'Vegetable Macroni',
      secondAcc: 'Tomato Ketchup',
      southItem: 'Idli with Sambhar',
      southAcc: 'Coconut Chutney',
      healthy: '-',
      bread: 'Brown Bread',
      plainMilk: true,
      fruit: 'Mixed Cut Fruits',
    },
    lunch: {
      southLentil: 'Pappu Charu',
      southVeg: 'Seasonal Vegetable*',
      southCarb: 'Soya Biryani',
      northLentil: 'Punjabi Kadhi Pakoda',
      northVeg: 'Dum Aloo',
      northCarb: 'Plain Rice',
      curdRaita: 'Majjiga Pulusu',
      bread: 'Roti',
      accompaniment: 'Green Salad',
    },
    snacks: {
      snack: 'Kachouri',
      accompaniment: 'Aloo Sabji',
      beverage2: 'Rooh Afza',
    },
    dinner: {
      southLentil: 'Senaga Pappu',
      southVeg: 'Avial',
      southCarb: 'Plain Rice',
      northLentil: 'White Chana',
      northVeg: 'Manchurian',
      northCarb: 'Fried Rice / Noodles',
      bread: 'Roti',
      accompaniment: 'Green Salad',
      dessert: 'Boondi Laddu',
    },
  },
  {
    week: 2,
    dayIndex: 5, // Friday 2
    breakfast: {
      northItem: 'Plain Prantha',
      northAcc: 'Soya Paneer Bhurji',
      secondItem: 'Aloo Bonda',
      secondAcc: 'Coconut Chutney',
      southItem: 'Vermicelli Upma',
      southAcc: 'Tomato Ketchup',
      healthy: '-',
      bread: 'White Bread',
      plainMilk: false,
      fruit: '-',
    },
    lunch: {
      southLentil: 'Mysore Sambhar',
      southVeg: 'Veg 65 / Cabbage 65',
      southCarb: 'Plain Rice',
      northLentil: 'Dal Palak',
      northVeg: 'Soya Chaap Masala',
      northCarb: 'Jeera Rice',
      curdRaita: 'Plain Curd',
      bread: 'Roti',
      accompaniment: 'Fryums',
    },
    snacks: {
      snack: 'Dabeli',
      accompaniment: 'Imly Chutney',
      beverage2: 'Coffee',
    },
    dinner: {
      southLentil: 'Meal Maker Curry',
      southVeg: 'Kerala Urulai Roast',
      southCarb: 'Plain Rice',
      northLentil: 'Dal Makhni',
      northVeg: 'Seasonal Vegetable*',
      northCarb: 'Vegetable Khichdi',
      bread: 'Roti and Ajwain Roti',
      accompaniment: 'Green Salad',
      dessert: 'Gajar Ka Halwa / Ice Cream',
    },
  },
  {
    week: 2,
    dayIndex: 6, // Saturday 2
    breakfast: {
      northItem: 'Stuffed Gobhi / Onion Prantha',
      northAcc: 'Packed Curd',
      secondItem: 'Indori Poha',
      secondAcc: 'Tomato Ketchup',
      southItem: 'Medu Vada with Sambhar',
      southAcc: 'Peanut Chutney',
      healthy: 'Mix Dal Sprouts',
      bread: 'Brown Bread',
      plainMilk: true,
      fruit: '-',
    },
    lunch: {
      southLentil: 'Cabbage Pappu',
      southVeg: 'Aloo Gadda Vepudu',
      southCarb: 'Andhara Veg Biryani',
      northLentil: 'Rajma',
      northVeg: 'Kadai Paneer',
      northCarb: 'Plain Rice',
      curdRaita: 'Dahi Bhalla',
      bread: 'Roti',
      accompaniment: 'Green Salad and Imly Chutney',
    },
    snacks: {
      snack: 'Hakka Noodles',
      accompaniment: '-',
      beverage2: 'Tang',
    },
    dinner: {
      southLentil: 'Pepper Rasam',
      southVeg: 'Seasonal Vegetable*',
      southCarb: 'Bisi Belle Bath',
      northLentil: 'Panchratani Dal',
      northVeg: 'Mix Veg',
      northCarb: 'Plain Rice',
      bread: 'Roti',
      accompaniment: 'Fryums',
      dessert: 'Fruit Custard',
    },
  },
];

function resolveSeasonal(
  cuisine: 'north' | 'south',
  meal: 'lunch' | 'dinner',
  week: WeekNumber,
  dayIndex: DayIndex,
  rawName: string,
  season: SeasonKey
): { name: string; isSeasonal: boolean; seasonalNote?: string } {
  if (!rawName.includes('*')) {
    return { name: rawName, isSeasonal: false };
  }
  const key = `${cuisine}-${meal}-${week}-${dayIndex}`;
  const entry = SEASONAL_VEGETABLES[key];
  if (!entry) {
    return { name: rawName.replace('*', ''), isSeasonal: true };
  }
  const seasonLabel = SEASONS.find((s) => s.key === season)?.label ?? season;
  return {
    name: entry[season],
    isSeasonal: true,
    seasonalNote: `${seasonLabel} seasonal special`,
  };
}

export function resolveDayMeal(
  week: WeekNumber,
  dayIndex: DayIndex,
  mealType: MealType,
  season: SeasonKey
): DayMealPlan {
  const raw = RAW_MENU.find((d) => d.week === week && d.dayIndex === dayIndex) ?? RAW_MENU[0];
  const timing = MEAL_TIMINGS[mealType];

  if (mealType === 'breakfast') {
    const b = raw.breakfast;
    const accompanimentItems: MenuDish[] = [];
    const seenAcc = new Set<string>();
    const rawAccs: { name: string; role: string; category: DishCategory }[] = [
      { name: b.northAcc, role: 'North Side', category: 'north' },
      { name: b.secondAcc, role: 'Tiffin Side', category: 'salad' },
      { name: b.southAcc, role: 'South Side', category: 'south' },
    ];
    for (const acc of rawAccs) {
      const clean = acc.name.trim();
      if (!clean || clean === '-') continue;
      const key = clean.toLowerCase();
      if (seenAcc.has(key)) continue;
      seenAcc.add(key);
      accompanimentItems.push({
        id: `${week}-${dayIndex}-bf-acc-${accompanimentItems.length + 1}`,
        name: clean,
        role: acc.role,
        section: 'Hot Plates',
        category: acc.category,
      });
    }

    const dishes: MenuDish[] = [
      {
        id: `${week}-${dayIndex}-bf-n1`,
        name: b.northItem,
        role: 'North Special',
        section: 'Hot Plates',
        category: 'bread',
        accompaniment: b.northAcc !== '-' ? b.northAcc : undefined,
      },
      {
        id: `${week}-${dayIndex}-bf-2`,
        name: b.secondItem,
        role: 'Tiffin Special',
        section: 'Hot Plates',
        category: b.secondItem.toLowerCase().includes('dalia') ? 'healthy' : 'snack',
        accompaniment: b.secondAcc !== '-' ? b.secondAcc : undefined,
      },
      {
        id: `${week}-${dayIndex}-bf-s3`,
        name: b.southItem,
        role: 'South Special',
        section: 'Hot Plates',
        category: 'south',
        accompaniment: b.southAcc !== '-' ? b.southAcc : undefined,
      },
      ...accompanimentItems,
      ...(b.healthy !== '-'
        ? [
            {
              id: `${week}-${dayIndex}-bf-h`,
              name: b.healthy,
              role: 'Healthy Option',
              section: 'Healthy & Bread',
              category: 'healthy' as DishCategory,
            },
          ]
        : []),
      ...(b.fruit !== '-'
        ? [
            {
              id: `${week}-${dayIndex}-bf-fr`,
              name: b.fruit,
              role: 'Fresh Fruit',
              section: 'Healthy & Bread',
              category: 'fruit' as DishCategory,
            },
          ]
        : []),
      {
        id: `${week}-${dayIndex}-bf-br`,
        name: `${b.bread} + Jam & Butter`,
        role: 'Daily Staple',
        section: 'Healthy & Bread',
        category: 'bread',
        accompaniment: 'One Butter Sachet',
      },
      {
        id: `${week}-${dayIndex}-bf-tea`,
        name: 'Masala Tea',
        role: 'Hot Beverage 1',
        section: 'Beverages',
        category: 'beverage',
      },
      {
        id: `${week}-${dayIndex}-bf-cof`,
        name: 'Hot Coffee',
        role: 'Hot Beverage 2',
        section: 'Beverages',
        category: 'beverage',
      },
      ...(b.plainMilk
        ? [
            {
              id: `${week}-${dayIndex}-bf-milk`,
              name: 'Plain Milk',
              role: 'Hot Beverage 3',
              section: 'Beverages',
              category: 'beverage' as DishCategory,
            },
          ]
        : []),
    ];

    return {
      mealType: 'breakfast',
      label: timing.label,
      timingWorking: timing.working,
      timingSunday: timing.sunday,
      headline: b.northItem,
      summary: `${b.northItem}, ${b.southItem}${b.fruit !== '-' ? ` & ${b.fruit}` : ''}`,
      dishes,
      sections: ['Hot Plates', 'Healthy & Bread', 'Beverages'],
    };
  }

  if (mealType === 'lunch') {
    const l = raw.lunch;
    const northSeasonal = resolveSeasonal('north', 'lunch', week, dayIndex, l.northVeg, season);
    const southSeasonal = resolveSeasonal('south', 'lunch', week, dayIndex, l.southVeg, season);

    const dishes: MenuDish[] = [
      {
        id: `${week}-${dayIndex}-ln-nl`,
        name: l.northLentil,
        role: 'North Lentils',
        section: 'North Indian',
        category: 'dal',
      },
      {
        id: `${week}-${dayIndex}-ln-nv`,
        name: northSeasonal.name,
        role: 'North Main Veg',
        section: 'North Indian',
        category: 'north',
        isSeasonal: northSeasonal.isSeasonal,
        seasonalNote: northSeasonal.seasonalNote,
      },
      {
        id: `${week}-${dayIndex}-ln-nc`,
        name: l.northCarb,
        role: 'North Rice / Pulao',
        section: 'North Indian',
        category: 'rice',
      },
      {
        id: `${week}-${dayIndex}-ln-nr`,
        name: l.curdRaita,
        role: 'Curd / Raita',
        section: 'North Indian',
        category: 'raita',
      },
      {
        id: `${week}-${dayIndex}-ln-sl`,
        name: l.southLentil,
        role: 'Sambhar / Rasam',
        section: 'South Indian',
        category: 'dal',
      },
      {
        id: `${week}-${dayIndex}-ln-sv`,
        name: southSeasonal.name,
        role: 'South Main Veg',
        section: 'South Indian',
        category: 'south',
        isSeasonal: southSeasonal.isSeasonal,
        seasonalNote: southSeasonal.seasonalNote,
      },
      {
        id: `${week}-${dayIndex}-ln-sc`,
        name: l.southCarb,
        role: 'South Staple',
        section: 'South Indian',
        category: 'rice',
      },
      {
        id: `${week}-${dayIndex}-ln-br`,
        name: l.bread,
        role: 'Indian Breads',
        section: 'Breads & Salad',
        category: 'bread',
      },
      {
        id: `${week}-${dayIndex}-ln-ac`,
        name: l.accompaniment,
        role: 'Accompaniment',
        section: 'Breads & Salad',
        category: 'salad',
      },
    ];

    return {
      mealType: 'lunch',
      label: timing.label,
      timingWorking: timing.working,
      timingSunday: timing.sunday,
      headline: northSeasonal.name,
      summary: `${l.northLentil}, ${northSeasonal.name} & ${l.southCarb}`,
      dishes,
      sections: ['North Indian', 'South Indian', 'Breads & Salad'],
    };
  }

  if (mealType === 'snacks') {
    const s = raw.snacks;
    // Per Note 4: Apr-Sep serves drinks; Oct-Mar serves Coffee instead
    const isWinterBeverageRule = season === 'nov-feb';
    const bev2Name =
      isWinterBeverageRule && s.beverage2 !== 'Coffee'
        ? 'Coffee (Winter Menu)'
        : s.beverage2;
    const bev2Adjusted = isWinterBeverageRule && s.beverage2 !== 'Coffee';

    const dishes: MenuDish[] = [
      {
        id: `${week}-${dayIndex}-sn-main`,
        name: s.snack,
        role: 'Evening Snack',
        section: 'Snacks & Sides',
        category: 'snack',
        accompaniment: s.accompaniment !== '-' ? s.accompaniment : undefined,
      },
      ...(s.accompaniment !== '-'
        ? [
            {
              id: `${week}-${dayIndex}-sn-acc`,
              name: s.accompaniment,
              role: 'Accompaniment',
              section: 'Snacks & Sides',
              category: 'salad' as DishCategory,
            },
          ]
        : []),
      {
        id: `${week}-${dayIndex}-sn-tea`,
        name: 'Hot Tea',
        role: 'Beverage 1',
        section: 'Beverages',
        category: 'beverage',
      },
      {
        id: `${week}-${dayIndex}-sn-bev2`,
        name: bev2Name,
        role: 'Beverage 2',
        section: 'Beverages',
        category: 'beverage',
        isNoteAdjusted: bev2Adjusted,
        seasonalNote: bev2Adjusted
          ? `Replaces ${s.beverage2} (Oct–Mar rule)`
          : s.beverage2 !== 'Coffee'
            ? 'Summer refreshment (Apr–Sep)'
            : undefined,
      },
    ];

    return {
      mealType: 'snacks',
      label: timing.label,
      timingWorking: timing.working,
      timingSunday: timing.sunday,
      headline: s.snack,
      summary: `${s.snack}${s.accompaniment !== '-' ? ` with ${s.accompaniment}` : ''} & Tea`,
      dishes,
      sections: ['Snacks & Sides', 'Beverages'],
    };
  }

  // Dinner
  const d = raw.dinner;
  const northSeasonal = resolveSeasonal('north', 'dinner', week, dayIndex, d.northVeg, season);
  const southSeasonal = resolveSeasonal('south', 'dinner', week, dayIndex, d.southVeg, season);

  const dishes: MenuDish[] = [
    {
      id: `${week}-${dayIndex}-dn-nl`,
      name: d.northLentil,
      role: 'North Lentils',
      section: 'North Indian',
      category: 'dal',
    },
    {
      id: `${week}-${dayIndex}-dn-nv`,
      name: northSeasonal.name,
      role: 'North Main Veg',
      section: 'North Indian',
      category: 'north',
      isSeasonal: northSeasonal.isSeasonal,
      seasonalNote: northSeasonal.seasonalNote,
    },
    {
      id: `${week}-${dayIndex}-dn-nc`,
      name: d.northCarb,
      role: 'North Rice / Pulao',
      section: 'North Indian',
      category: 'rice',
    },
    {
      id: `${week}-${dayIndex}-dn-sl`,
      name: d.southLentil,
      role: 'Sambhar / Rasam',
      section: 'South Indian',
      category: 'dal',
    },
    {
      id: `${week}-${dayIndex}-dn-sv`,
      name: southSeasonal.name,
      role: 'South Main Veg',
      section: 'South Indian',
      category: 'south',
      isSeasonal: southSeasonal.isSeasonal,
      seasonalNote: southSeasonal.seasonalNote,
    },
    {
      id: `${week}-${dayIndex}-dn-sc`,
      name: d.southCarb,
      role: 'South Staple',
      section: 'South Indian',
      category: 'rice',
    },
    {
      id: `${week}-${dayIndex}-dn-br`,
      name: d.bread,
      role: 'Indian Breads',
      section: 'Breads & Dessert',
      category: 'bread',
    },
    {
      id: `${week}-${dayIndex}-dn-ac`,
      name: d.accompaniment,
      role: 'Accompaniment',
      section: 'Breads & Dessert',
      category: 'salad',
    },
    {
      id: `${week}-${dayIndex}-dn-ds`,
      name: d.dessert,
      role: 'Dessert',
      section: 'Breads & Dessert',
      category: 'sweet',
    },
  ];

  return {
    mealType: 'dinner',
    label: timing.label,
    timingWorking: timing.working,
    timingSunday: timing.sunday,
    headline: northSeasonal.name,
    summary: `${northSeasonal.name}, ${d.northLentil} & ${d.dessert}`,
    dishes,
    sections: ['North Indian', 'South Indian', 'Breads & Dessert'],
  };
}

export interface LiveMealStatus {
  activeOrNextMeal: MealType;
  isServingNow: boolean;
  statusText: string;
  countdownLabel: string;
  dayIndex: DayIndex;
  week: WeekNumber;
  season: SeasonKey;
  upNextMeal: MealType;
  upNextDayIndex: DayIndex;
  upNextWeek: WeekNumber;
}

export function getSundayAnchoredWeekIndex(date: Date): number {
  // Use local calendar midnight so day transitions happen at exact local 00:00
  const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceEpoch = Math.round(localMidnight.getTime() / 86400000);
  // Jan 1, 1970 was Thursday (4); adding 4 aligns week boundaries to Sunday 00:00
  return Math.floor((daysSinceEpoch + 4) / 7);
}

export function detectSeason(date: Date): SeasonKey {
  const m = date.getMonth() + 1; // 1..12
  if (m >= 8 && m <= 10) return 'aug-oct';
  if (m >= 3 && m <= 7) return 'mar-may';
  return 'nov-feb';
}

function formatDuration(mins: number): string {
  const safe = Math.max(1, Math.round(mins));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getLiveMealStatus(now: Date, flipWeekParity = false): LiveMealStatus {
  const dayIndex = now.getDay() as DayIndex;
  const isSunday = dayIndex === 0;
  const sunWeekIdx = getSundayAnchoredWeekIndex(now);
  const baseWeek: WeekNumber = sunWeekIdx % 2 === 0 ? 1 : 2;
  const week: WeekNumber = flipWeekParity ? (baseWeek === 1 ? 2 : 1) : baseWeek;
  const season = detectSeason(now);
  const nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

  const bf = MEAL_TIMINGS.breakfast;
  const bfStart = isSunday ? bf.startSunMin : bf.startWorkMin;
  const bfEnd = isSunday ? bf.endSunMin : bf.endWorkMin;

  const ln = MEAL_TIMINGS.lunch;
  const lnStart = isSunday ? ln.startSunMin : ln.startWorkMin;
  const lnEnd = isSunday ? ln.endSunMin : ln.endWorkMin;

  const sn = MEAL_TIMINGS.snacks;
  const snStart = isSunday ? sn.startSunMin : sn.startWorkMin;
  const snEnd = isSunday ? sn.endSunMin : sn.endWorkMin;

  const dn = MEAL_TIMINGS.dinner;
  const dnStart = isSunday ? dn.startSunMin : dn.startWorkMin;
  const dnEnd = isSunday ? dn.endSunMin : dn.endWorkMin;

  // 1) After 12:00 AM midnight until Breakfast ends -> Breakfast
  if (nowMin < bfEnd) {
    const isServing = nowMin >= bfStart;
    return {
      activeOrNextMeal: 'breakfast',
      isServingNow: isServing,
      statusText: isServing ? `Serving ${bf.label} right now` : `Up next: ${bf.label}`,
      countdownLabel: isServing
        ? `Ends in ${formatDuration(bfEnd - nowMin)}`
        : `Starts in ${formatDuration(bfStart - nowMin)}`,
      dayIndex,
      week,
      season,
      upNextMeal: 'breakfast',
      upNextDayIndex: dayIndex,
      upNextWeek: week,
    };
  }

  // 2) After Breakfast finishes until Lunch ends (3:00 PM) -> Lunch
  if (nowMin < lnEnd) {
    const isServing = nowMin >= lnStart;
    return {
      activeOrNextMeal: 'lunch',
      isServingNow: isServing,
      statusText: isServing ? `Serving ${ln.label} right now` : `Up next: ${ln.label}`,
      countdownLabel: isServing
        ? `Ends in ${formatDuration(lnEnd - nowMin)}`
        : `Starts in ${formatDuration(lnStart - nowMin)}`,
      dayIndex,
      week,
      season,
      upNextMeal: 'lunch',
      upNextDayIndex: dayIndex,
      upNextWeek: week,
    };
  }

  // 3) While Evening Snacks is actively serving (5:00 PM – 6:30 PM) -> Snacks
  if (nowMin >= snStart && nowMin < snEnd) {
    return {
      activeOrNextMeal: 'snacks',
      isServingNow: true,
      statusText: `Serving ${sn.label} right now`,
      countdownLabel: `Ends in ${formatDuration(snEnd - nowMin)}`,
      dayIndex,
      week,
      season,
      upNextMeal: 'snacks',
      upNextDayIndex: dayIndex,
      upNextWeek: week,
    };
  }

  // 4) After 3:00 PM (except active Snacks) until 12:00 AM midnight -> Dinner
  if (nowMin < dnEnd) {
    const isServing = nowMin >= dnStart;
    return {
      activeOrNextMeal: 'dinner',
      isServingNow: isServing,
      statusText: isServing ? `Serving ${dn.label} right now` : `Up next: ${dn.label}`,
      countdownLabel: isServing
        ? `Ends in ${formatDuration(dnEnd - nowMin)}`
        : `Starts in ${formatDuration(dnStart - nowMin)}`,
      dayIndex,
      week,
      season,
      upNextMeal: 'dinner',
      upNextDayIndex: dayIndex,
      upNextWeek: week,
    };
  }

  // 5) After Dinner ends (9:30 PM – 11:59 PM): keep showing Dinner until midnight 12:00 AM
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrowDayIndex = tomorrow.getDay() as DayIndex;
  const nextBreakfastStart =
    tomorrowDayIndex === 0 ? bf.startSunMin : bf.startWorkMin;
  const minsUntilMidnight = 24 * 60 - nowMin;
  return {
    activeOrNextMeal: 'dinner',
    isServingNow: false,
    statusText: 'Dinner ended · Breakfast after 12 AM',
    countdownLabel: `Breakfast in ${formatDuration(minsUntilMidnight + nextBreakfastStart)}`,
    dayIndex,
    week,
    season,
    upNextMeal: 'dinner',
    upNextDayIndex: dayIndex,
    upNextWeek: week,
  };
}

export interface SearchHit {
  week: WeekNumber;
  dayIndex: DayIndex;
  dayName: string;
  mealType: MealType;
  mealLabel: string;
  dish: MenuDish;
}

export function searchAllMeals(query: string, season: SeasonKey, favoritesOnly = false, favoriteNames: string[] = []): SearchHit[] {
  const q = query.trim().toLowerCase();
  const hits: SearchHit[] = [];
  const mealTypes: MealType[] = ['breakfast', 'lunch', 'snacks', 'dinner'];

  for (const week of [1, 2] as WeekNumber[]) {
    for (let d = 0; d < 7; d++) {
      const dayIndex = d as DayIndex;
      for (const mealType of mealTypes) {
        const plan = resolveDayMeal(week, dayIndex, mealType, season);
        for (const dish of plan.dishes) {
          const isFav = favoriteNames.includes(dish.name);
          if (favoritesOnly && !isFav) continue;
          if (
            !q ||
            dish.name.toLowerCase().includes(q) ||
            (dish.accompaniment && dish.accompaniment.toLowerCase().includes(q)) ||
            dish.role.toLowerCase().includes(q)
          ) {
            hits.push({
              week,
              dayIndex,
              dayName: DAY_NAMES[dayIndex],
              mealType,
              mealLabel: plan.label,
              dish,
            });
          }
        }
      }
    }
  }

  return hits;
}
