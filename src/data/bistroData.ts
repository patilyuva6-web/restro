export type DishCategory =
  | 'Appetizers'
  | 'Salads'
  | 'Main Courses'
  | 'Desserts'
  | 'Beverages';

export type DietaryType = 'veg' | 'nonveg';

export type ArtworkVariant =
  | 'octopus'
  | 'hummus'
  | 'salad-med'
  | 'salad-chicken'
  | 'salmon'
  | 'duck'
  | 'risotto'
  | 'cheesecake'
  | 'tiramisu'
  | 'lemonade'
  | 'iced-coffee'
  | 'blood-orange'
  | 'cappuccino';

export interface DishOptionGroup {
  label: string;
  choices: string[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number; // Price in INR (₹)
  offerPercent?: number; // e.g. 15 means 15% off
  offerLabel?: string; // Optional custom offer label e.g. "Chef's Deal"
  available?: boolean;
  rating: number;
  reviewCount: number;
  category: DishCategory;
  type: DietaryType;
  tag?: 'Bestseller' | 'Must Try' | 'Chef’s Pick';
  image?: string;
  artwork?: ArtworkVariant;
  prepMinutes: number;
  allergens?: string;
  options?: DishOptionGroup;
}

export interface StoreOffer {
  enabled: boolean;
  title: string;
  badgeText: string;
  description: string;
  code: string;
}

export interface RestaurantProfileData {
  name: string;
  cuisines: string;
  address: string;
  hours: string;
  rating: number;
  reviewCountLabel: string;
  serviceStyle: string;
  distance: string;
  priceForTwo: string;
  tagline: string;
}

export interface GuestReview {
  id: string;
  author: string;
  roleOrContext: string;
  rating: number;
  date: string;
  orderedDish: string;
  comment: string;
}

export const DEFAULT_RESTAURANT_INFO: RestaurantProfileData = {
  name: 'The Bistro Table',
  cuisines: 'Continental · Italian · Bistro · Desserts',
  address: '124 Bistro Way, New York, NY 10012',
  hours: 'Open 11:30 AM – 10:00 PM',
  rating: 4.6,
  reviewCountLabel: '1,240+ Reviews',
  serviceStyle: 'Dine-In Service',
  distance: '1.2 km',
  priceForTwo: '₹1,400 for two',
  tagline:
    'Seasonal handmade pastas, wood-grilled plates, and French-inspired pastry crafted daily.',
};

export const DEFAULT_STORE_OFFER: StoreOffer = {
  enabled: true,
  title: 'Evening Bistro Table Offer',
  badgeText: '15% OFF',
  description: 'Enjoy 15% off across signature appetizers and handmade pastas during evening dining hours.',
  code: 'BISTRO15',
};

export const CATEGORIES: Array<'All' | DishCategory> = [
  'All',
  'Appetizers',
  'Salads',
  'Main Courses',
  'Desserts',
  'Beverages',
];

export const DISH_IMAGE_PRESETS = [
  { label: 'No Photo (Culinary Illustration)', value: '' },
  {
    label: 'Truffle Arancini Photo',
    value: '/src/assets/images/dish_truffle_arancini_1797134626422.jpg',
  },
  {
    label: 'Burrata & Heirloom Photo',
    value: '/src/assets/images/dish_burrata_heirloom_1797134626319.jpg',
  },
  {
    label: 'Prime Ribeye Steak Photo',
    value: '/src/assets/images/dish_ribeye_steak_1797134626440.jpg',
  },
  {
    label: 'Wild Mushroom Pasta Photo',
    value: '/src/assets/images/dish_mushroom_pasta_1797134628932.jpg',
  },
  {
    label: 'Chocolate Lava Cake Photo',
    value: '/src/assets/images/dish_chocolate_lava_cake_1797134628332.jpg',
  },
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'truffle-arancini',
    name: 'Truffle Arancini',
    description:
      'Crispy carnaroli risotto balls folded with wild porcini mushrooms, aged Parmigiano-Reggiano, and black truffle aioli.',
    price: 540,
    offerPercent: 15,
    offerLabel: 'Evening Special',
    available: true,
    rating: 4.8,
    reviewCount: 214,
    category: 'Appetizers',
    type: 'veg',
    tag: 'Bestseller',
    image: '/src/assets/images/dish_truffle_arancini_1797134626422.jpg',
    prepMinutes: 14,
    allergens: 'Dairy, Gluten, Egg',
    options: {
      label: 'Aioli Serving',
      choices: ['Drizzled on Plate', 'Extra Aioli on Side'],
    },
  },
  {
    id: 'burrata-heirloom',
    name: 'Burrata & Heirloom Tomatoes',
    description:
      'Creamy Pugliese burrata with vine-ripened heirloom tomatoes, sweet basil pesto, aged Modena balsamic, and grilled sourdough.',
    price: 620,
    available: true,
    rating: 4.7,
    reviewCount: 168,
    category: 'Appetizers',
    type: 'veg',
    image: '/src/assets/images/dish_burrata_heirloom_1797134626319.jpg',
    prepMinutes: 10,
    allergens: 'Dairy, Gluten, Pine Nuts',
    options: {
      label: 'Bread Selection',
      choices: ['Charred Sourdough', 'Gluten-Free Seeded Toast'],
    },
  },
  {
    id: 'charred-octopus',
    name: 'Charred Mediterranean Octopus',
    description:
      'Wood-grilled Spanish octopus with smoked Spanish paprika, roasted fingerling potatoes, lemon herb oil, and crisp chorizo.',
    price: 780,
    offerPercent: 10,
    available: true,
    rating: 4.8,
    reviewCount: 142,
    category: 'Appetizers',
    type: 'nonveg',
    tag: 'Must Try',
    artwork: 'octopus',
    prepMinutes: 16,
    allergens: 'Shellfish',
    options: {
      label: 'Spice Profile',
      choices: ['Classic Smoked Paprika', 'Extra Calabrian Chili'],
    },
  },
  {
    id: 'roasted-garlic-hummus',
    name: 'Roasted Garlic Hummus',
    description:
      'Silky chickpea purée blended with slow-roasted garlic, tahini, Kalamata olives, cold-pressed olive oil, and warm house-baked pita.',
    price: 440,
    available: true,
    rating: 4.7,
    reviewCount: 95,
    category: 'Appetizers',
    type: 'veg',
    artwork: 'hummus',
    prepMinutes: 8,
    allergens: 'Sesame, Gluten',
  },
  {
    id: 'mediterranean-salad',
    name: 'Mediterranean Market Salad',
    description:
      'Crisp little gem lettuce, Persian cucumber, Kalamata olives, barrel-aged sheep feta, and Meyer lemon oregano vinaigrette.',
    price: 480,
    available: true,
    rating: 4.6,
    reviewCount: 89,
    category: 'Salads',
    type: 'veg',
    artwork: 'salad-med',
    prepMinutes: 9,
    allergens: 'Dairy',
    options: {
      label: 'Dressing',
      choices: ['Tossed Lightly', 'Dressing on the Side'],
    },
  },
  {
    id: 'grilled-chicken-salad',
    name: 'Herb-Grilled Chicken Salad',
    description:
      'Free-range roasted chicken breast over baby arugula, marinated cherry tomatoes, shaved fennel, and Dijon shallot dressing.',
    price: 640,
    available: true,
    rating: 4.8,
    reviewCount: 131,
    category: 'Salads',
    type: 'nonveg',
    artwork: 'salad-chicken',
    prepMinutes: 12,
    options: {
      label: 'Dressing',
      choices: ['Dijon Shallot Vinaigrette', 'Lemon Olive Oil'],
    },
  },
  {
    id: 'ribeye-steak',
    name: 'Prime Ribeye Steak (12 oz)',
    description:
      'Grass-fed center-cut ribeye seared in cast iron, finished with black truffle herb butter, charred broccolini, and hand-cut frites.',
    price: 1650,
    offerPercent: 10,
    offerLabel: 'Chef’s Table Deal',
    available: true,
    rating: 4.9,
    reviewCount: 312,
    category: 'Main Courses',
    type: 'nonveg',
    tag: 'Bestseller',
    image: '/src/assets/images/dish_ribeye_steak_1797134626440.jpg',
    prepMinutes: 24,
    allergens: 'Dairy',
    options: {
      label: 'Temperature',
      choices: ['Medium Rare', 'Medium', 'Medium Well', 'Rare'],
    },
  },
  {
    id: 'creamy-mushroom-pasta',
    name: 'Wild Mushroom Tagliatelle',
    description:
      'Hand-rolled egg tagliatelle tossed in roasted chanterelle and cremini cream sauce with fresh thyme and 24-month Parmigiano.',
    price: 820,
    offerPercent: 15,
    available: true,
    rating: 4.7,
    reviewCount: 194,
    category: 'Main Courses',
    type: 'veg',
    image: '/src/assets/images/dish_mushroom_pasta_1797134628932.jpg',
    prepMinutes: 18,
    allergens: 'Gluten, Dairy, Egg',
    options: {
      label: 'Pasta Preparation',
      choices: ['Traditional Al Dente', 'With Extra Truffle Oil'],
    },
  },
  {
    id: 'grilled-salmon',
    name: 'Pan-Seared Atlantic Salmon',
    description:
      'Crisp-skinned salmon fillet with roasted heirloom carrots, asparagus spears, crushed baby potatoes, and preserved lemon beurre blanc.',
    price: 1180,
    available: true,
    rating: 4.8,
    reviewCount: 176,
    category: 'Main Courses',
    type: 'nonveg',
    tag: 'Must Try',
    artwork: 'salmon',
    prepMinutes: 20,
    allergens: 'Fish, Dairy',
    options: {
      label: 'Sauce',
      choices: ['Lemon Beurre Blanc', 'Olive Oil & Herbs'],
    },
  },
  {
    id: 'duck-confit',
    name: 'Crisp Duck Leg Confit',
    description:
      'Slow-braised duck leg with Beluga lentils, caramelized shallots, and rosemary Madeira reduction.',
    price: 1350,
    available: true,
    rating: 4.8,
    reviewCount: 108,
    category: 'Main Courses',
    type: 'nonveg',
    artwork: 'duck',
    prepMinutes: 22,
  },
  {
    id: 'saffron-risotto',
    name: 'Saffron & Asparagus Risotto',
    description:
      'Acquerello risotto simmered with Spanish saffron, charred green asparagus tips, mascarpone, and toasted hazelnuts.',
    price: 890,
    available: true,
    rating: 4.7,
    reviewCount: 92,
    category: 'Main Courses',
    type: 'veg',
    artwork: 'risotto',
    prepMinutes: 20,
    allergens: 'Dairy, Tree Nuts',
  },
  {
    id: 'chocolate-lava-cake',
    name: 'Valrhona Chocolate Lava Cake',
    description:
      'Warm 70% dark chocolate fondant cake with a flowing molten core, fresh raspberries, and Chantilly cream.',
    price: 460,
    offerPercent: 20,
    offerLabel: 'Dessert Hour',
    available: true,
    rating: 4.9,
    reviewCount: 287,
    category: 'Desserts',
    type: 'veg',
    tag: 'Bestseller',
    image: '/src/assets/images/dish_chocolate_lava_cake_1797134628332.jpg',
    prepMinutes: 14,
    allergens: 'Dairy, Gluten, Egg',
  },
  {
    id: 'classic-cheesecake',
    name: 'Baked Vanilla Cheesecake',
    description:
      'Velvety Madagascar vanilla bean cheesecake on a butter biscuit crust with warm wild berry compote.',
    price: 420,
    available: true,
    rating: 4.7,
    reviewCount: 149,
    category: 'Desserts',
    type: 'veg',
    artwork: 'cheesecake',
    prepMinutes: 6,
    allergens: 'Dairy, Gluten, Egg',
  },
  {
    id: 'mascarpone-tiramisu',
    name: 'Espresso Mascarpone Tiramisu',
    description:
      'Savoiardi biscuits steeped in dark Italian roast espresso, layered with whipped mascarpone zabaglione and cocoa.',
    price: 490,
    available: true,
    rating: 4.8,
    reviewCount: 163,
    category: 'Desserts',
    type: 'veg',
    tag: 'Chef’s Pick',
    artwork: 'tiramisu',
    prepMinutes: 6,
    allergens: 'Dairy, Gluten, Egg',
  },
  {
    id: 'fresh-lemonade',
    name: 'Pressed Mint Lemonade',
    description:
      'Freshly squeezed Amalfi-style lemons, garden spearmint leaves, cane syrup, and crushed ice.',
    price: 220,
    available: true,
    rating: 4.6,
    reviewCount: 114,
    category: 'Beverages',
    type: 'veg',
    artwork: 'lemonade',
    prepMinutes: 4,
    options: {
      label: 'Sweetness',
      choices: ['Balanced Classic', 'Lightly Sweetened'],
    },
  },
  {
    id: 'iced-coffee',
    name: 'Cold Brew Iced Latte',
    description:
      '18-hour single-origin cold brew coffee over crystal ice with velvety whole milk or barista oat milk.',
    price: 260,
    available: true,
    rating: 4.8,
    reviewCount: 138,
    category: 'Beverages',
    type: 'veg',
    artwork: 'iced-coffee',
    prepMinutes: 4,
    options: {
      label: 'Milk Choice',
      choices: ['Whole Milk', 'Oat Milk', 'Black (No Milk)'],
    },
  },
  {
    id: 'blood-orange-spritzer',
    name: 'Blood Orange Botanical Spritz',
    description:
      'Sicilian blood orange juice, rosemary infusion, sparkling mineral water, and dehydrated citrus wheel.',
    price: 290,
    available: true,
    rating: 4.7,
    reviewCount: 79,
    category: 'Beverages',
    type: 'veg',
    artwork: 'blood-orange',
    prepMinutes: 4,
  },
  {
    id: 'artisanal-cappuccino',
    name: 'Double Espresso Cappuccino',
    description:
      'Freshly pulled double shot of northern Italian espresso topped with micro-foamed steamed milk.',
    price: 240,
    available: true,
    rating: 4.8,
    reviewCount: 102,
    category: 'Beverages',
    type: 'veg',
    artwork: 'cappuccino',
    prepMinutes: 5,
    options: {
      label: 'Milk Choice',
      choices: ['Whole Milk', 'Oat Milk', 'Almond Milk'],
    },
  },
];

export const PRIX_FIXE_COURSES = [
  {
    course: 'First Course',
    note: 'Select one starter for the table',
    items: [
      {
        name: 'Truffle Arancini',
        detail: 'Wild mushroom carnaroli risotto, black truffle aioli, aged Parmigiano',
        pairing: 'Franciacorta Brut NV',
      },
      {
        name: 'Burrata & Heirloom Tomatoes',
        detail: 'Pugliese burrata, basil oil, 12-year Modena balsamic, sourdough',
        pairing: 'Soave Classico, Veneto',
      },
      {
        name: 'Charred Mediterranean Octopus',
        detail: 'Fingerling potato, smoked paprika, Meyer lemon herb emulsion',
        pairing: 'Albariño, Rías Baixas',
      },
    ],
  },
  {
    course: 'Second Course',
    note: 'Prepared to order from our hearth & pasta station',
    items: [
      {
        name: 'Prime Ribeye Steak (12 oz)',
        detail: 'Compound truffle herb butter, charred broccolini, hand-cut pommes frites',
        pairing: 'Barolo DOCG, Piedmont',
      },
      {
        name: 'Wild Mushroom Tagliatelle',
        detail: 'Chanterelle & cremini cream, fresh thyme, cracked black Tellicherry pepper',
        pairing: 'Pinot Noir, Côte de Beaune',
      },
      {
        name: 'Pan-Seared Atlantic Salmon',
        detail: 'Heirloom carrots, asparagus, preserved lemon beurre blanc',
        pairing: 'Chablis Premier Cru',
      },
    ],
  },
  {
    course: 'Third Course',
    note: 'Finished with pastry and house espresso',
    items: [
      {
        name: 'Valrhona Chocolate Lava Cake',
        detail: 'Molten 70% dark chocolate center, fresh raspberries, Chantilly',
        pairing: '20-Year Tawny Port',
      },
      {
        name: 'Espresso Mascarpone Tiramisu',
        detail: 'Savoiardi biscuits, whipped zabaglione, Valrhona cocoa',
        pairing: 'Amaro Nonino Quintessentia',
      },
    ],
  },
];

export const INITIAL_REVIEWS: GuestReview[] = [
  {
    id: 'rev-1',
    author: 'Claire Vance',
    roleOrContext: 'Evening Dining · Main Room',
    rating: 5,
    date: 'December 8, 2026',
    orderedDish: 'Prime Ribeye Steak & Truffle Arancini',
    comment:
      'The ribeye arrived medium-rare right on temperature with the truffle butter melting over the crust. Attentive service and crisp pommes frites.',
  },
  {
    id: 'rev-2',
    author: 'Marcus Delgado',
    roleOrContext: 'Regular Guest · Marble Counter',
    rating: 5,
    date: 'December 4, 2026',
    orderedDish: 'Wild Mushroom Tagliatelle',
    comment:
      'Handmade pasta texture is rare to find at this price point. The chanterelle sauce is rich without feeling heavy, and the burrata starter had peak-season flavor.',
  },
  {
    id: 'rev-3',
    author: 'Hannah Lin',
    roleOrContext: 'Weekend Dinner',
    rating: 4,
    date: 'November 29, 2026',
    orderedDish: 'Valrhona Chocolate Lava Cake',
    comment:
      'Warm molten center and tart raspberries balance each other beautifully. Paired wonderfully with a double espresso.',
  },
  {
    id: 'rev-4',
    author: 'David Okafor',
    roleOrContext: 'Date Night · Garden Patio',
    rating: 5,
    date: 'November 21, 2026',
    orderedDish: 'Charred Mediterranean Octopus',
    comment:
      'Tender octopus with real smoky char and crisp chorizo notes. The dining room atmosphere feels genuinely thoughtful.',
  },
];

export function formatRupees(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function getEffectivePrice(item: MenuItem): number {
  if (item.offerPercent && item.offerPercent > 0) {
    return Math.round(item.price * (1 - item.offerPercent / 100));
  }
  return item.price;
}
