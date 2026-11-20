import React from 'react';
import { DishCategory, MealType } from '../data/messMenu';

interface HeroPlateArtProps {
  mealType: MealType;
  size?: 'sm' | 'md' | 'lg';
}

const HERO_THALI_MAP: Record<MealType, string> = {
  breakfast: '/dishes/hero-breakfast.webp',
  lunch: '/dishes/hero-lunch.webp',
  snacks: '/dishes/hero-snacks.webp',
  dinner: '/dishes/hero-dinner.webp',
};

export const HeroPlateArt: React.FC<HeroPlateArtProps> = ({ mealType, size = 'md' }) => {
  const dim =
    size === 'sm'
      ? 'w-28 h-28'
      : size === 'lg'
        ? 'w-48 h-48 sm:w-56 sm:h-56'
        : 'w-36 h-36 sm:w-40 sm:h-40';

  return (
    <div
      className={`relative ${dim} flex items-center justify-center select-none`}
      aria-hidden="true"
    >
      {/* Natural plate shadow */}
      <div className="absolute inset-x-4 bottom-2 h-4 rounded-full bg-black/15" />

      <img
        src={HERO_THALI_MAP[mealType]}
        alt=""
        width={192}
        height={192}
        fetchPriority="high"
        decoding="async"
        className="relative w-full h-full object-contain select-none"
      />
    </div>
  );
};

interface DishTileArtProps {
  category: DishCategory;
  name: string;
  sizeClassName?: string;
}

const DISH_PHOTO_MAP: Record<string, string> = {
  // Paneer Butter Masala bucket
  'paneer butter masala': '/dishes/paneer-butter-masala.webp',
  'kadai paneer': '/dishes/paneer-butter-masala.webp',
  'paneer do pyaza': '/dishes/paneer-butter-masala.webp',
  'matar paneer / matar mushroom': '/dishes/paneer-butter-masala.webp',

  // Palak Paneer / Saag bucket
  'palak paneer / kadai paneer': '/dishes/palak-paneer.webp',
  'palak corn / chana': '/dishes/palak-paneer.webp',
  'palak corn + makairoti / poori': '/dishes/palak-paneer.webp',
  'sarso saag + makairoti / poori': '/dishes/palak-paneer.webp',

  // Yellow Dal Tadka bucket
  'arhar dal': '/dishes/dal-tadka.webp',
  'yellow dal fry': '/dishes/dal-tadka.webp',
  'yellow moong dal': '/dishes/dal-tadka.webp',
  'moong chhilka dal': '/dishes/dal-tadka.webp',
  'dal milijuli': '/dishes/dal-tadka.webp',
  'panchratani dal': '/dishes/dal-tadka.webp',
  'hari moong dal': '/dishes/dal-tadka.webp',
  'beerakaya pappu': '/dishes/dal-tadka.webp',
  'cabbage pappu': '/dishes/dal-tadka.webp',
  'kandhi pappu': '/dishes/dal-tadka.webp',
  'mudha pappu': '/dishes/dal-tadka.webp',

  // Dal Makhni / Dark Lentils bucket
  'dal makhni': '/dishes/dal-makhni.webp',
  'maah ki dal': '/dishes/dal-makhni.webp',
  'maah chana dal': '/dishes/dal-makhni.webp',
  'sabut masoor dal': '/dishes/dal-makhni.webp',
  'lobia dal': '/dishes/dal-makhni.webp',
  'dal palak': '/dishes/dal-makhni.webp',

  // Rajma bucket
  'rajma': '/dishes/rajma.webp',
  'rajma rasila': '/dishes/rajma.webp',

  // Chhole / Chana bucket
  'pindi chhole': '/dishes/chhole.webp',
  'white chana': '/dishes/chhole.webp',
  'black chana': '/dishes/black-chana.webp',
  'black chana masala': '/dishes/black-chana.webp',

  // Kadhi Pakoda bucket
  'punjabi kadhi pakoda': '/dishes/kadhi-pakoda.webp',
  'majjiga pulusu': '/dishes/kadhi-pakoda.webp',
  'mor kuzhambu': '/dishes/kadhi-pakoda.webp',

  // Dry Aloo / Gobhi / Bhindi bucket
  'aloo gobhi adraki': '/dishes/aloo-gobhi-dry.webp',
  'aloo gobhi matar': '/dishes/aloo-gobhi-dry.webp',
  'aloo methi': '/dishes/aloo-gobhi-dry.webp',
  'aloo shimla': '/dishes/aloo-gobhi-dry.webp',
  'aloo shimla mirch': '/dishes/aloo-gobhi-dry.webp',
  'aloo parwal / shimla mirch': '/dishes/aloo-gobhi-dry.webp',
  'aloo hara pyaz': '/dishes/aloo-gobhi-dry.webp',
  'aloo beans': '/dishes/aloo-gobhi-dry.webp',
  'aloo matar dry': '/dishes/aloo-gobhi-dry.webp',
  'karela aloo fry': '/dishes/aloo-gobhi-dry.webp',
  'khatta meetha petha': '/dishes/aloo-gobhi-dry.webp',
  'bhindi masala': '/dishes/bhindi-masala.webp',
  'bhindi do pyaza': '/dishes/bhindi-masala.webp',

  // Aloo Gravy / Kofta / Mix Veg bucket
  'dum aloo': '/dishes/aloo-gravy-kofta.webp',
  'aloo matar gravy': '/dishes/aloo-gravy-kofta.webp',
  'aloo pyaz masaledar': '/dishes/aloo-gravy-kofta.webp',
  'aloo bengan chokha': '/dishes/aloo-gravy-kofta.webp',
  'bengan bhartha / gobhi gajar matar': '/dishes/aloo-gravy-kofta.webp',
  'arbi ajwaini masala': '/dishes/aloo-gravy-kofta.webp',
  'jimikand matar': '/dishes/aloo-gravy-kofta.webp',
  'shalgam matar': '/dishes/aloo-gravy-kofta.webp',
  'ghia kofta curry': '/dishes/aloo-gravy-kofta.webp',
  'mix veg kofta': '/dishes/aloo-gravy-kofta.webp',
  'louki / tori lababdar': '/dishes/aloo-gravy-kofta.webp',
  'mix veg': '/dishes/aloo-gravy-kofta.webp',
  'matar nutri': '/dishes/aloo-gravy-kofta.webp',
  'nutri keema matar': '/dishes/aloo-gravy-kofta.webp',
  'soya chaap masala': '/dishes/aloo-gravy-kofta.webp',
  'meal maker curry': '/dishes/aloo-gravy-kofta.webp',
  'mushroom matar / methi malai matar': '/dishes/aloo-gravy-kofta.webp',

  // Idli, Dosa & Sambhar bucket
  'idli with sambhar': '/dishes/idli-sambhar.webp',
  'masala vegetable idli': '/dishes/idli-sambhar.webp',
  'ghee masala dosa': '/dishes/masala-dosa.webp',
  'mysore paneer masala dosa': '/dishes/masala-dosa.webp',

  // Sambhar & Rasam bucket
  'sambhar': '/dishes/sambhar-rasam.webp',
  'drum stick sambhar': '/dishes/sambhar-rasam.webp',
  'mysore sambhar': '/dishes/sambhar-rasam.webp',
  'thakkali sambhar': '/dishes/sambhar-rasam.webp',
  'vengaya sambhar (onion)': '/dishes/sambhar-rasam.webp',
  'pasi paruppu sambar': '/dishes/sambhar-rasam.webp',
  'pappu charu': '/dishes/sambhar-rasam.webp',
  'tomato pappu': '/dishes/sambhar-rasam.webp',
  'garlic pepper rasam': '/dishes/sambhar-rasam.webp',
  'pepper rasam': '/dishes/sambhar-rasam.webp',
  'tamarind rasam': '/dishes/sambhar-rasam.webp',
  'tomato rasam': '/dishes/sambhar-rasam.webp',
  'pachi pulusu': '/dishes/sambhar-rasam.webp',
  'kara kuzhambu': '/dishes/sambhar-rasam.webp',
  'chamagadda pulusu': '/dishes/sambhar-rasam.webp',

  // Manchurian / Chilli bucket
  'manchurian': '/dishes/manchurian.webp',
  'nutri chilly': '/dishes/manchurian.webp',

  // South Poriyal & Dry Stir-fry bucket
  'beans poriyal': '/dishes/south-poriyal.webp',
  'cabbage poriyal': '/dishes/south-poriyal.webp',
  'cauliflower poriyal': '/dishes/south-poriyal.webp',
  'mix veg poriyal': '/dishes/south-poriyal.webp',
  'potato peas poriyal': '/dishes/south-poriyal.webp',
  'beans dum fry': '/dishes/south-poriyal.webp',
  'cabbage dum fry with chana dal': '/dishes/south-poriyal.webp',
  'donda kaya fry': '/dishes/south-poriyal.webp',
  'aloo gadda vepudu': '/dishes/south-poriyal.webp',
  'artikai vepudu': '/dishes/south-poriyal.webp',
  'kerala urulai roast': '/dishes/south-poriyal.webp',
  'avial': '/dishes/south-poriyal.webp',

  // South Gravy / Pulusu / Kurma bucket
  'bagara baingan': '/dishes/south-curry-pulusu.webp',
  'gutti vankaya': '/dishes/south-curry-pulusu.webp',
  'vankaya curry': '/dishes/south-curry-pulusu.webp',
  'baigan matar': '/dishes/south-curry-pulusu.webp',
  'bhindi pulusu': '/dishes/bhindi-masala.webp',
  'arbi pulusu': '/dishes/south-curry-pulusu.webp',
  'zimikand pulusu': '/dishes/south-curry-pulusu.webp',
  'chikkudukaya curry': '/dishes/south-curry-pulusu.webp',
  'kundru masala': '/dishes/south-curry-pulusu.webp',
  'drumstick': '/dishes/south-curry-pulusu.webp',
  'drumstick / baigan matar': '/dishes/south-curry-pulusu.webp',
  'drumstick tomato': '/dishes/south-curry-pulusu.webp',
  'kundru 65': '/dishes/veg-65.webp',
  'beans tomato aaloo curry': '/dishes/south-curry-pulusu.webp',
  'turnip peas curry': '/dishes/south-curry-pulusu.webp',
  'tomato meal maker': '/dishes/south-curry-pulusu.webp',
  'mushroom chettinad curry': '/dishes/south-curry-pulusu.webp',
  'paruppu urundai kulambu': '/dishes/south-curry-pulusu.webp',
  'vada curry': '/dishes/south-curry-pulusu.webp',
  'vegetable kurma': '/dishes/south-curry-pulusu.webp',
  'vegetable sagu': '/dishes/south-curry-pulusu.webp',
  'senaga pappu': '/dishes/south-curry-pulusu.webp',

  // Veg 65 / Bajji bucket
  'potato 65': '/dishes/veg-65.webp',
  'veg 65 / cabbage 65': '/dishes/veg-65.webp',
  'veg 65 / mirchi bajji': '/dishes/veg-65.webp',
  'veg bajji': '/dishes/veg-65.webp',
  'mangalore bajji': '/dishes/veg-65.webp',

  // Biryani bucket
  'hyderabadi biryani': '/dishes/biryani.webp',
  'andhara veg biryani': '/dishes/biryani.webp',
  'veg dum biryani': '/dishes/biryani.webp',
  'soya biryani': '/dishes/biryani.webp',
  'soya & matar dum biryani': '/dishes/biryani.webp',
  'khuska': '/dishes/biryani.webp',

  // Pulao & Rice bucket
  'plain rice': '/dishes/pulao-rice.webp',
  'jeera rice': '/dishes/pulao-rice.webp',
  'jeera onion pulao': '/dishes/pulao-rice.webp',
  'bhuna onion pulao': '/dishes/pulao-rice.webp',
  'matar pulao': '/dishes/pulao-rice.webp',
  'veg pulao': '/dishes/pulao-rice.webp',
  'coconut rice': '/dishes/pulao-rice.webp',
  'pudina rice': '/dishes/pulao-rice.webp',

  // Lemon / Tomato Rice / Khichdi bucket
  'lemon rice': '/dishes/lemon-tomato-rice.webp',
  'chitranna rice': '/dishes/lemon-tomato-rice.webp',
  'tomato rice': '/dishes/lemon-tomato-rice.webp',
  'tomato bath': '/dishes/lemon-tomato-rice.webp',
  'puliyodharai': '/dishes/lemon-tomato-rice.webp',
  'bisi belle bath': '/dishes/lemon-tomato-rice.webp',
  'vegetable khichdi': '/dishes/khichdi.webp',

  // Curd Rice & Pongal bucket
  'curd rice': '/dishes/curd-rice.webp',
  'hot pongal': '/dishes/curd-rice.webp',

  // Noodles & Pasta bucket
  'hakka noodles': '/dishes/noodles-fried-rice.webp',
  'fried rice / noodles': '/dishes/noodles-fried-rice.webp',
  'vegetable macroni': '/dishes/macaroni.webp',

  // Stuffed Prantha bucket
  'aloo prantha': '/dishes/stuffed-prantha.webp',
  'stuffed aloo / mooli methi prantha': '/dishes/stuffed-prantha.webp',
  'stuffed gobhi / onion prantha': '/dishes/stuffed-prantha.webp',
  'stuffed mix prantha': '/dishes/stuffed-prantha.webp',
  'stuffed mooli / onion prantha': '/dishes/stuffed-prantha.webp',
  'soya paneer prantha': '/dishes/stuffed-prantha.webp',
  'plain prantha': '/dishes/stuffed-prantha.webp',
  'missa prantha': '/dishes/stuffed-prantha.webp',

  // Roti & Kulcha bucket
  'roti': '/dishes/roti-thali-bread.webp',
  'roti and ajwain roti': '/dishes/roti-thali-bread.webp',
  'roti and missi roti': '/dishes/roti-thali-bread.webp',
  'roti and spinach roti': '/dishes/roti-thali-bread.webp',
  'roti / litti': '/dishes/roti-thali-bread.webp',
  'kulcha': '/dishes/kulcha.webp',
  'kulcha (toasted)': '/dishes/kulcha.webp',

  // Poori & Bhatura bucket
  'poori': '/dishes/poori-bhatura.webp',
  'roti and bhatura': '/dishes/poori-bhatura.webp',

  // Bread, Jam & Butter bucket
  'white bread + jam & butter': '/dishes/bread-butter-jam.webp',
  'brown bread + jam & butter': '/dishes/bread-butter-jam.webp',
  'veg. stuffed toast': '/dishes/bread-butter-jam.webp',

  // Medu Vada & Bonda bucket
  'medu vada with sambhar': '/dishes/medu-vada.webp',
  'minapa punugulu': '/dishes/medu-vada.webp',
  'mysore bonda': '/dishes/medu-vada.webp',
  'aloo bonda': '/dishes/medu-vada.webp',

  // Upma & Utthapam bucket
  'vegetable rawa upma': '/dishes/upma-utthapam.webp',
  'vermicelli upma': '/dishes/upma-utthapam.webp',
  'mix veg utthapam': '/dishes/uttapam.webp',

  // Poha bucket
  'indori poha': '/dishes/poha.webp',

  // Samosa, Kachouri & Pakoda bucket
  'samosa': '/dishes/samosa-kachouri.webp',
  'kachouri': '/dishes/kachouri.webp',
  'bread pakoda': '/dishes/samosa-kachouri.webp',
  'bread roll': '/dishes/samosa-kachouri.webp',

  // Vada Pav, Dabeli & Pav Bhaji bucket
  'vada pav': '/dishes/vada-pav-dabeli.webp',
  'dabeli': '/dishes/dabeli.webp',
  'pav': '/dishes/pav-bhaji.webp',
  'bhaji': '/dishes/pav-bhaji.webp',

  // Sandwich bucket
  'bombay sandwich': '/dishes/sandwich.webp',
  'bombay cheese grilled sandwich': '/dishes/sandwich.webp',
  'cold sandwich': '/dishes/sandwich.webp',
  'veg coleslaw sandwich': '/dishes/sandwich.webp',
  'roasted paneer & corn sub': '/dishes/sandwich.webp',

  // Campus shop snacks & bowls
  'steamed paneer momos (8 pcs)': '/dishes/momos.webp',
  'crunchy kurkure veg momos (8 pcs)': '/dishes/momos.webp',
  'crispy veg spring rolls (4 pcs)': '/dishes/spring-rolls.webp',
  'crispy punjabi samosa (2 pcs)': '/dishes/samosa-kachouri.webp',
  'stuffed paneer bread pakoda': '/dishes/samosa-kachouri.webp',
  'mumbai classic vada pav': '/dishes/vada-pav-dabeli.webp',
  'crispy aloo tikki cheese burger': '/dishes/vada-pav-dabeli.webp',
  'peri peri loaded fries': '/dishes/peri-peri-fries.webp',
  'tadka cheese maggi': '/dishes/noodles-fried-rice.webp',
  'chilli garlic hakka noodles': '/dishes/noodles-fried-rice.webp',
  'hyderabadi veg dum biryani': '/dishes/biryani.webp',
  'dal makhni & jeera rice bowl': '/dishes/dal-makhni.webp',
  'amritsari chhole bhature': '/dishes/chhole.webp',
  'mini paneer kadai meal box': '/dishes/paneer-butter-masala.webp',
  'double paneer tikka roll': '/dishes/stuffed-prantha.webp',
  'toasted bun maska & jam': '/dishes/bread-butter-jam.webp',
  'steamed idli vada combo': '/dishes/idli-sambhar.webp',
  'onion tomato rava uttapam': '/dishes/uttapam.webp',
  'tempered curd rice bowl': '/dishes/curd-rice.webp',
  'adrak elaichi kulhad chai': '/dishes/tea-coffee.webp',
  'madras filter coffee': '/dishes/coffee.webp',
  'thick oreo cold coffee': '/dishes/coffee.webp',
  'dark chocolate brownie shake': '/dishes/coffee.webp',
  'roasted jeera masala chaas': '/dishes/cold-drinks.webp',
  'fresh watermelon mint cooler': '/dishes/cold-drinks.webp',
  'sprouts, corn & paneer salad bowl': '/dishes/salad-sprouts.webp',

  // Bhel Poori bucket
  'bhel poori': '/dishes/bhel-poori.webp',

  // Gulab Jamun & Sweets bucket
  'gulab jamun': '/dishes/gulab-jamun.webp',
  'rasgulla': '/dishes/rasgulla.webp',
  'balushahi': '/dishes/rasgulla.webp',

  // Halwa, Barfi & Laddu bucket
  'suji halwa': '/dishes/halwa-barfi.webp',
  'gajar ka halwa / ice cream': '/dishes/halwa-barfi.webp',
  'moong dal halwa / ice cream': '/dishes/halwa-barfi.webp',
  'besan barfi': '/dishes/halwa-barfi.webp',
  'besan burfi': '/dishes/halwa-barfi.webp',
  'boondi laddu': '/dishes/boondi-laddu.webp',
  'coconut laddu': '/dishes/boondi-laddu.webp',

  // Kheer & Custard bucket
  'kheer': '/dishes/kheer-custard.webp',
  'semiya kheer': '/dishes/kheer-custard.webp',
  'fruit custard': '/dishes/fruit-custard.webp',

  // Raita & Curd bucket
  'boondi raita': '/dishes/raita-curd.webp',
  'mix-veg raita': '/dishes/raita-curd.webp',
  'cucumber / ghiya raita': '/dishes/raita-curd.webp',
  'lauki mint raita': '/dishes/raita-curd.webp',
  'fruit raita': '/dishes/fruit-custard.webp',
  'plain curd': '/dishes/raita-curd.webp',
  'dahi bhalla': '/dishes/dahi-bhalla.webp',

  // Salad, Sprouts & Sides bucket
  'green salad': '/dishes/salad-sprouts.webp',
  'green salad and imly chutney': '/dishes/salad-sprouts.webp',
  'pickled salad': '/dishes/salad-sprouts.webp',
  'pickled onion': '/dishes/salad-sprouts.webp',
  'moong sprouts': '/dishes/salad-sprouts.webp',
  'mix dal sprouts': '/dishes/salad-sprouts.webp',
  'soyaseed sprouts': '/dishes/salad-sprouts.webp',
  'fryums': '/dishes/fryums.webp',
  'green chutney': '/dishes/chutney-sides.webp',
  'imly chutney': '/dishes/chutney-sides.webp',
  'tomato ketchup': '/dishes/chutney-sides.webp',
  'coconut chutney': '/dishes/chutney-sides.webp',
  'peanut chutney': '/dishes/chutney-sides.webp',
  'tomato chutney': '/dishes/chutney-sides.webp',
  'south tomato chutney': '/dishes/chutney-sides.webp',
  'coriander coconut chutney': '/dishes/chutney-sides.webp',
  'tomato gojju': '/dishes/chutney-sides.webp',
  'pickle': '/dishes/chutney-sides.webp',
  'packed curd': '/dishes/raita-curd.webp',
  'vegetable sambhar': '/dishes/sambhar-rasam.webp',
  'aloo chana curry': '/dishes/chhole.webp',
  'chana / matar gravy': '/dishes/chhole.webp',
  'aloo curry': '/dishes/aloo-gravy-kofta.webp',
  'hing jeera aloo (dry)': '/dishes/aloo-gobhi-dry.webp',
  'aloo bhujia': '/dishes/aloo-gobhi-dry.webp',
  'soya paneer bhurji': '/dishes/paneer-butter-masala.webp',
  'aloo sabji': '/dishes/aloo-gravy-kofta.webp',
  'nutri gravy': '/dishes/aloo-gravy-kofta.webp',

  // Dalia & Milk bucket
  'milk dalia': '/dishes/dalia-milk.webp',
  'sweet dalia': '/dishes/dalia-milk.webp',
  'vegetable dalia': '/dishes/dalia-milk.webp',
  'plain milk': '/dishes/dalia-milk.webp',

  // Fruits bucket
  'mixed cut fruits': '/dishes/fruits.webp',
  'banana': '/dishes/fruits.webp',

  // Tea & Coffee buckets
  'masala tea': '/dishes/tea-coffee.webp',
  'hot tea': '/dishes/tea-coffee.webp',
  'coffee': '/dishes/coffee.webp',
  'hot coffee': '/dishes/coffee.webp',
  'coffee (winter menu)': '/dishes/coffee.webp',

  // Cold Drinks bucket
  'rooh afza': '/dishes/cold-drinks.webp',
  'aam panna': '/dishes/cold-drinks.webp',
  'tang': '/dishes/cold-drinks.webp',
  'lemon water': '/dishes/cold-drinks.webp',
};

export function getDishPhotoSrc(name: string): string | undefined {
  return DISH_PHOTO_MAP[name.trim().toLowerCase()];
}

export const DishTileArt: React.FC<DishTileArtProps> = ({
  category,
  name,
  sizeClassName = 'w-16 h-16',
}) => {
  const lower = name.trim().toLowerCase();
  const photoSrc = DISH_PHOTO_MAP[lower];

  if (photoSrc) {
    return (
      <img
        src={photoSrc}
        alt=""
        aria-hidden="true"
        width={72}
        height={72}
        loading="lazy"
        decoding="async"
        className={`${sizeClassName} object-contain select-none`}
      />
    );
  }

  // Smart matching for authentic individual item artwork inside the #EDE8D8 tiles
  if (lower.includes('paneer') || lower.includes('kofta') || lower.includes('chaap') || lower.includes('manchurian')) {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
        <circle cx="40" cy="42" r="26" fill="#FCFAF2" stroke="#DCD5BE" strokeWidth="2" />
        <circle cx="40" cy="42" r="21" fill="#D9653B" />
        <rect x="28" y="32" width="10" height="10" rx="2.5" fill="#FFF7E2" />
        <rect x="43" y="35" width="9" height="9" rx="2.5" fill="#FFF7E2" />
        <rect x="34" y="45" width="10" height="9" rx="2.5" fill="#FFF7E2" />
        <circle cx="49" cy="48" r="3" fill="#4D8A57" />
        <circle cx="31" cy="45" r="2.5" fill="#4D8A57" />
      </svg>
    );
  }

  if (lower.includes('biryani') || lower.includes('pulao') || lower.includes('khichdi') || lower.includes('rice') || lower.includes('puliyodharai') || lower.includes('chitranna') || lower.includes('bisi belle') || lower.includes('khuska')) {
    const isYellow = lower.includes('lemon') || lower.includes('bisi') || lower.includes('chitranna') || lower.includes('puliyodharai') || lower.includes('khichdi');
    const isTomato = lower.includes('tomato');
    const fillMain = isTomato ? '#E4896B' : isYellow ? '#F0C75E' : '#FAF7EC';
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
        <circle cx="40" cy="42" r="26" fill="#FCFAF2" stroke="#DCD5BE" strokeWidth="2" />
        <circle cx="40" cy="42" r="20" fill={fillMain} />
        <circle cx="34" cy="36" r="2.5" fill="#5E8C54" />
        <circle cx="46" cy="44" r="2.5" fill="#D97438" />
        <circle cx="38" cy="50" r="2" fill="#8C5D32" />
        <circle cx="48" cy="35" r="2" fill="#8C5D32" />
        <ellipse cx="40" cy="38" rx="4" ry="2" fill="#FFFFFF" opacity="0.65" />
      </svg>
    );
  }

  if (lower.includes('idli') || lower.includes('vada') || lower.includes('bonda') || lower.includes('utthapam') || lower.includes('pongal') || lower.includes('punugulu') || lower.includes('bajji')) {
    const isVada = lower.includes('vada');
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
        <circle cx="40" cy="42" r="26" fill="#FCFAF2" stroke="#DCD5BE" strokeWidth="2" />
        {isVada ? (
          <>
            <circle cx="34" cy="46" r="11" fill="#D48B3B" />
            <circle cx="34" cy="46" r="4" fill="#FCFAF2" />
            <circle cx="48" cy="36" r="10" fill="#DE9A49" />
            <circle cx="48" cy="36" r="3.5" fill="#FCFAF2" />
          </>
        ) : (
          <>
            <circle cx="33" cy="44" r="11" fill="#FBF9F0" stroke="#E5DEC9" strokeWidth="1.5" />
            <circle cx="48" cy="36" r="10.5" fill="#FFFFFF" stroke="#E5DEC9" strokeWidth="1.5" />
            <circle cx="47" cy="50" r="7" fill="#E3973B" />
          </>
        )}
      </svg>
    );
  }

  if (lower.includes('prantha') || lower.includes('poori') || lower.includes('roti') || lower.includes('bhatura') || lower.includes('kulcha') || lower.includes('bread') || lower.includes('litti')) {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
        <circle cx="40" cy="42" r="26" fill="#FCFAF2" stroke="#DCD5BE" strokeWidth="2" />
        <circle cx="40" cy="42" r="19" fill="#E4B86B" />
        <circle cx="40" cy="42" r="16" fill="#EECA84" />
        <circle cx="35" cy="37" r="2.2" fill="#B57B2E" opacity="0.55" />
        <circle cx="46" cy="44" r="2.5" fill="#B57B2E" opacity="0.5" />
        <circle cx="38" cy="48" r="2" fill="#B57B2E" opacity="0.45" />
        <rect x="37" y="39" width="6" height="6" rx="1.5" fill="#FFF8DC" />
      </svg>
    );
  }

  if (lower.includes('tea') || lower.includes('coffee') || lower.includes('milk') || lower.includes('rooh afza') || lower.includes('tang') || lower.includes('panna') || lower.includes('lemon water')) {
    const cupLiquid = lower.includes('milk')
      ? '#FFFDF8'
      : lower.includes('rooh afza')
        ? '#D94366'
        : lower.includes('tang')
          ? '#ED9028'
          : lower.includes('panna') || lower.includes('lemon')
            ? '#BBD66B'
            : lower.includes('coffee')
              ? '#6A4028'
              : '#C98349';
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
        <circle cx="40" cy="42" r="22" fill="#FAF7EE" stroke="#DCD5BE" strokeWidth="2" />
        <circle cx="40" cy="42" r="16" fill={cupLiquid} />
        <ellipse cx="36" cy="37" rx="5" ry="2.5" fill="#FFFFFF" opacity="0.35" />
        <rect x="59" y="39" width="7" height="6" rx="3" fill="#E4DEC8" />
      </svg>
    );
  }

  if (category === 'sweet' || lower.includes('jamun') || lower.includes('halwa') || lower.includes('kheer') || lower.includes('burfi') || lower.includes('barfi') || lower.includes('laddu') || lower.includes('rasgulla') || lower.includes('custard') || lower.includes('balushahi')) {
    const isWhite = lower.includes('rasgulla') || lower.includes('kheer') || lower.includes('custard');
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
        <circle cx="40" cy="42" r="25" fill="#FCFAF2" stroke="#DCD5BE" strokeWidth="2" />
        <circle cx="40" cy="42" r="19" fill="#F5DFAC" opacity="0.55" />
        {isWhite ? (
          <>
            <circle cx="34" cy="40" r="8" fill="#FFFFFF" stroke="#E5DEC9" strokeWidth="1" />
            <circle cx="47" cy="45" r="7.5" fill="#FFFDF5" stroke="#E5DEC9" strokeWidth="1" />
          </>
        ) : (
          <>
            <circle cx="34" cy="40" r="8" fill="#8A4119" />
            <circle cx="47" cy="45" r="7.5" fill="#9E4E20" />
            <circle cx="32" cy="38" r="2" fill="#C97642" />
          </>
        )}
      </svg>
    );
  }

  if (category === 'raita') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
        <circle cx="40" cy="42" r="24" fill="#FCFAF2" stroke="#DCD5BE" strokeWidth="2" />
        <circle cx="40" cy="42" r="19" fill="#FFFFFF" />
        <circle cx="34" cy="38" r="2.5" fill="#DFAA46" />
        <circle cx="45" cy="40" r="2.5" fill="#DFAA46" />
        <circle cx="39" cy="48" r="2.5" fill="#DFAA46" />
        <circle cx="41" cy="34" r="2" fill="#4D8A57" />
      </svg>
    );
  }

  if (category === 'salad' || category === 'fruit' || lower.includes('sprouts')) {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
        <circle cx="40" cy="42" r="25" fill="#FCFAF2" stroke="#DCD5BE" strokeWidth="2" />
        <circle cx="33" cy="38" r="9" fill="#7FB864" />
        <circle cx="47" cy="37" r="8" fill="#E3664C" />
        <circle cx="41" cy="50" r="9" fill="#F0C24B" />
        <circle cx="33" cy="38" r="5.5" fill="#B5DA96" />
      </svg>
    );
  }

  if (category === 'snack') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
        <circle cx="40" cy="42" r="25" fill="#FCFAF2" stroke="#DCD5BE" strokeWidth="2" />
        <path d="M24 52 L40 24 L56 52 Z" fill="#DF9638" stroke="#BC7620" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M30 49 L40 31 L50 49 Z" fill="#EEB057" />
      </svg>
    );
  }

  if (category === 'dal') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
        <circle cx="40" cy="42" r="25" fill="#FCFAF2" stroke="#DCD5BE" strokeWidth="2" />
        <circle cx="40" cy="42" r="19" fill={lower.includes('makhni') || lower.includes('rajma') || lower.includes('chana') || lower.includes('chhole') ? '#9C482B' : '#E3A434'} />
        <path d="M32 39 Q40 47 48 39" stroke="#C84624" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="40" cy="38" r="2.8" fill="#4D8A57" />
      </svg>
    );
  }

  // Default veg / sabzi bowl
  return (
    <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-xs" aria-hidden="true">
      <circle cx="40" cy="42" r="25" fill="#FCFAF2" stroke="#DCD5BE" strokeWidth="2" />
      <circle cx="40" cy="42" r="19" fill="#5D8F49" />
      <circle cx="34" cy="38" r="5" fill="#E39E3B" />
      <circle cx="46" cy="46" r="4.5" fill="#DF6F48" />
      <circle cx="45" cy="36" r="3.5" fill="#8CC46D" />
    </svg>
  );
};
