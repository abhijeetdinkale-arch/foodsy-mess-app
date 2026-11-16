import { DishCategory } from './messMenu';

export interface DishNutritionProfile {
  servingLabel: string;
  kcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  description: string;
  ingredients: string;
}

const KEYWORD_PROFILES: { match: string[]; profile: DishNutritionProfile }[] = [
  {
    match: ['paneer butter masala', 'kadai paneer', 'paneer do pyaza', 'matar paneer', 'palak paneer'],
    profile: {
      servingLabel: '220 g',
      kcal: 340,
      proteinG: 14,
      fatG: 22,
      carbsG: 18,
      description: 'Soft cottage cheese simmered in spiced tomato-cashew or spinach gravy.',
      ingredients: 'Cottage cheese (paneer), tomato puree, onion, ginger-garlic, whole spices, cream',
    },
  },
  {
    match: ['dal makhni', 'maah ki dal', 'sabut masoor', 'rajma', 'pindi chhole', 'chhole', 'black chana'],
    profile: {
      servingLabel: '220 g',
      kcal: 275,
      proteinG: 12,
      fatG: 9,
      carbsG: 36,
      description: 'Slow-cooked whole lentils finished with aromatic spices and fresh coriander.',
      ingredients: 'Whole lentils/legumes, tomato, onion, cumin, ginger, coriander, ghee/oil',
    },
  },
  {
    match: ['dal', 'pappu', 'sambhar', 'sambar', 'rasam'],
    profile: {
      servingLabel: '200 g',
      kcal: 185,
      proteinG: 9,
      fatG: 5,
      carbsG: 26,
      description: 'Light, comforting tempered lentil preparation cooked with turmeric and curry leaves.',
      ingredients: 'Yellow lentils, turmeric, mustard seeds, cumin, garlic, curry leaves, tomato',
    },
  },
  {
    match: ['biryani', 'pulao'],
    profile: {
      servingLabel: '280 g',
      kcal: 390,
      proteinG: 10,
      fatG: 12,
      carbsG: 59,
      description: 'Fragrant long-grain basmati rice layered with spiced seasonal vegetables and herbs.',
      ingredients: 'Basmati rice, mixed vegetables, mint, whole spices, fried onion, saffron/turmeric',
    },
  },
  {
    match: ['prantha', 'paratha'],
    profile: {
      servingLabel: '180 g',
      kcal: 310,
      proteinG: 8,
      fatG: 12,
      carbsG: 43,
      description: 'Crisp pan-roasted whole wheat flatbread stuffed with spiced fillings.',
      ingredients: 'Whole wheat flour, spiced potato/vegetable filling, green chilli, coriander, oil',
    },
  },
  {
    match: ['dosa', 'idli', 'vada', 'utthapam', 'uttapam', 'upma', 'pongal'],
    profile: {
      servingLabel: '200 g',
      kcal: 245,
      proteinG: 7,
      fatG: 6,
      carbsG: 41,
      description: 'Fermented South Indian rice-lentil classic served hot with chutney and sambhar.',
      ingredients: 'Parboiled rice, urad dal, curry leaves, mustard seeds, coconut chutney',
    },
  },
  {
    match: ['momos', 'spring roll', 'noodles', 'manchurian', 'maggi'],
    profile: {
      servingLabel: '220 g',
      kcal: 320,
      proteinG: 9,
      fatG: 11,
      carbsG: 46,
      description: 'Popular campus Indo-Chinese favorite tossed with garlic, spring onion, and spices.',
      ingredients: 'Refined wheat, cabbage, carrot, capsicum, garlic, soy sauce, chilli chutney',
    },
  },
  {
    match: ['samosa', 'kachouri', 'pakoda', 'vada pav', 'dabeli', 'burger', 'fries', 'bhature', 'poori'],
    profile: {
      servingLabel: '170 g',
      kcal: 335,
      proteinG: 7,
      fatG: 16,
      carbsG: 41,
      description: 'Crisp golden street-style snack served warm with tangy campus chutneys.',
      ingredients: 'Spiced potato/lentil filling, wheat crust, gram flour, vegetable oil, spices',
    },
  },
  {
    match: ['sandwich', 'sub', 'toast', 'pav'],
    profile: {
      servingLabel: '180 g',
      kcal: 270,
      proteinG: 8,
      fatG: 9,
      carbsG: 38,
      description: 'Freshly toasted bread layered with crisp veggies, herbs, and mild spiced spread.',
      ingredients: 'Sandwich bread, cucumber, tomato, potato/paneer, butter, mint chutney',
    },
  },
  {
    match: ['roti', 'kulcha', 'bread', 'rice', 'khichdi'],
    profile: {
      servingLabel: '150 g',
      kcal: 215,
      proteinG: 6,
      fatG: 3,
      carbsG: 41,
      description: 'Freshly prepared everyday staple paired cleanly with curries and lentils.',
      ingredients: 'Whole wheat flour or steamed rice, water, pinch of salt',
    },
  },
  {
    match: ['raita', 'curd'],
    profile: {
      servingLabel: '140 g',
      kcal: 110,
      proteinG: 5,
      fatG: 5,
      carbsG: 10,
      description: 'Cool whipped yogurt lightly seasoned with roasted cumin and crispy boondi.',
      ingredients: 'Fresh curd (yogurt), roasted cumin powder, black salt, boondi/mint',
    },
  },
  {
    match: ['salad', 'sprouts', 'fruit', 'banana'],
    profile: {
      servingLabel: '140 g',
      kcal: 95,
      proteinG: 4,
      fatG: 1,
      carbsG: 19,
      description: 'Fresh crunchy seasonal produce rich in natural fiber and vitamins.',
      ingredients: 'Cucumber, carrot, beetroot, lemon juice or fresh seasonal fruits',
    },
  },
  {
    match: ['tea', 'coffee', 'milk', 'lassi', 'rooh afza', 'panna', 'tang', 'lemon', 'dalia'],
    profile: {
      servingLabel: '200 ml',
      kcal: 120,
      proteinG: 4,
      fatG: 3,
      carbsG: 18,
      description: 'Refreshing campus beverage brewed fresh for morning and evening energy.',
      ingredients: 'Milk/water, Assam tea leaves or coffee roast, sugar, cardamom/ginger',
    },
  },
  {
    match: ['halwa', 'kheer', 'gulab', 'jalebi', 'sweet', 'barfi', 'custard'],
    profile: {
      servingLabel: '120 g',
      kcal: 290,
      proteinG: 5,
      fatG: 11,
      carbsG: 42,
      description: 'Classic warm Indian dessert delicately flavored with cardamom.',
      ingredients: 'Milk/suji, sugar, ghee, green cardamom, roasted nuts',
    },
  },
];

const CATEGORY_FALLBACK: Record<DishCategory, DishNutritionProfile> = {
  north: {
    servingLabel: '200 g',
    kcal: 260,
    proteinG: 9,
    fatG: 12,
    carbsG: 28,
    description: 'Homestyle North Indian preparation cooked with onions, tomatoes, and roasted spices.',
    ingredients: 'Seasonal vegetables, tomato-onion gravy, turmeric, coriander, vegetable oil',
  },
  south: {
    servingLabel: '200 g',
    kcal: 225,
    proteinG: 6,
    fatG: 7,
    carbsG: 34,
    description: 'Tempered South Indian specialty with mustard seeds, curry leaves, and coconut.',
    ingredients: 'Fresh vegetables/lentils, curry leaves, mustard seeds, grated coconut, spices',
  },
  bread: {
    servingLabel: '140 g',
    kcal: 240,
    proteinG: 7,
    fatG: 6,
    carbsG: 39,
    description: 'Warm freshly made Indian flatbread prepared right off the tawa.',
    ingredients: 'Whole wheat flour, water, oil/ghee',
  },
  dal: {
    servingLabel: '200 g',
    kcal: 195,
    proteinG: 10,
    fatG: 5,
    carbsG: 27,
    description: 'Protein-rich slow-simmered lentils finished with a mild garlic-cumin tadka.',
    ingredients: 'Lentils, turmeric, cumin, garlic, tomato, fresh coriander',
  },
  rice: {
    servingLabel: '220 g',
    kcal: 265,
    proteinG: 5,
    fatG: 4,
    carbsG: 52,
    description: 'Fluffy steamed aromatic rice cooked light for lunch and dinner pairings.',
    ingredients: 'Long-grain rice, cumin/whole spices, water',
  },
  raita: {
    servingLabel: '140 g',
    kcal: 110,
    proteinG: 5,
    fatG: 5,
    carbsG: 10,
    description: 'Cooling yogurt side seasoned gently with roasted cumin.',
    ingredients: 'Fresh curd, roasted cumin, black salt, mint',
  },
  snack: {
    servingLabel: '170 g',
    kcal: 295,
    proteinG: 7,
    fatG: 13,
    carbsG: 38,
    description: 'Crispy savory evening snack served fresh with tangy chutney.',
    ingredients: 'Spiced potato/gram flour, herbs, vegetable oil, spices',
  },
  beverage: {
    servingLabel: '200 ml',
    kcal: 120,
    proteinG: 4,
    fatG: 3,
    carbsG: 18,
    description: 'Hot or chilled campus refresher prepared fresh.',
    ingredients: 'Milk/water, tea/coffee or fruit extract, natural sweeteners',
  },
  healthy: {
    servingLabel: '180 g',
    kcal: 180,
    proteinG: 7,
    fatG: 3,
    carbsG: 30,
    description: 'Light, wholesome fiber-rich dish designed for balanced daily nutrition.',
    ingredients: 'Whole grains/sprouts, seasonal vegetables, mild herbs',
  },
  sweet: {
    servingLabel: '120 g',
    kcal: 280,
    proteinG: 5,
    fatG: 10,
    carbsG: 42,
    description: 'Traditional sweet treat prepared fresh for dinner.',
    ingredients: 'Milk solids/grain, sugar, ghee, cardamom',
  },
  salad: {
    servingLabel: '130 g',
    kcal: 65,
    proteinG: 2,
    fatG: 1,
    carbsG: 13,
    description: 'Crisp raw seasonal vegetables sliced fresh.',
    ingredients: 'Cucumber, onion, tomato, carrot, lemon',
  },
  fruit: {
    servingLabel: '150 g',
    kcal: 95,
    proteinG: 1,
    fatG: 0,
    carbsG: 23,
    description: 'Fresh seasonal fruit serving naturally packed with vitamins.',
    ingredients: 'Seasonal fresh whole or cut fruit',
  },
};

export function getDishNutritionProfile(
  name: string,
  category: DishCategory,
  customDescription?: string,
  accompaniment?: string
): DishNutritionProfile {
  const lower = name.trim().toLowerCase();
  const matched = KEYWORD_PROFILES.find((entry) =>
    entry.match.some((kw) => lower.includes(kw))
  );
  const base = matched ? matched.profile : CATEGORY_FALLBACK[category];

  return {
    ...base,
    description: customDescription
      ? customDescription
      : accompaniment
        ? `${base.description} Served with ${accompaniment}.`
        : base.description,
  };
}
