import type { Addon, Category, CategoryId, OptionGroup, Product } from '../types'
import wrapImg from '../assets/images/shawarma-wrap.jpg'
import bashkaImg from '../assets/images/bashka.jpg'
import schnitzelImg from '../assets/images/schnitzel.jpg'
import boxImg from '../assets/images/box.jpg'

/*
 * Prices come from the restaurant's printed menu.
 * Add-on prices are examples for the test version: confirm them with the owner.
 */

export const CATEGORIES: Category[] = [
  { id: 'shawarma', name: 'شاورما', image: wrapImg },
  { id: 'bashka', name: 'باشكا', image: bashkaImg },
  { id: 'schnitzel', name: 'شنيتسل', image: schnitzelImg },
  { id: 'arabi', name: 'عربي', image: wrapImg },
  { id: 'boxes', name: 'بوكسات', image: boxImg },
]

const SANDWICH_ADDONS: Addon[] = [
  { id: 'mozzarella', label: 'موتزريلا', price: 3 },
  { id: 'cheddar', label: 'شيدر', price: 3 },
  { id: 'garlic', label: 'ثومية', price: 1 },
  { id: 'hot-sauce', label: 'صوص حار', price: 1 },
  { id: 'fries', label: 'بطاطا', price: 7 },
  { id: 'drink', label: 'مشروب', price: 5 },
]

const MEAL_ADDONS: Addon[] = [
  { id: 'extra-cheese', label: 'جبنة إضافية', price: 3 },
  { id: 'garlic', label: 'ثومية', price: 1 },
  { id: 'hot-sauce', label: 'صوص حار', price: 1 },
  { id: 'drink', label: 'مشروب', price: 5 },
]

const SHAWARMA_REMOVABLES = ['بصل', 'بندورة', 'مخلل', 'طحينة', 'خس']

/** Bread prices from the menu, expressed as a delta over the pita price. */
function breadGroup(pita: number, laffa: number, baguette: number): OptionGroup {
  return {
    id: 'bread',
    title: 'نوع الخبز',
    choices: [
      { id: 'pita', label: 'بيتا', priceDelta: 0 },
      { id: 'laffa', label: 'لغة', priceDelta: laffa - pita },
      { id: 'baguette', label: 'باجيت', priceDelta: baguette - pita },
    ],
  }
}

/** Arabi piece counts; prices from the menu, as deltas over the 10-piece price. */
function piecesGroup(p10: number, p15: number, p20: number, p80: number): OptionGroup {
  return {
    id: 'pieces',
    title: 'عدد القطع',
    choices: [
      { id: '10', label: '10 قطع', priceDelta: 0 },
      { id: '15', label: '15 قطعة', priceDelta: p15 - p10 },
      { id: '20', label: '20 قطعة', priceDelta: p20 - p10 },
      { id: '80', label: '80 قطعة', priceDelta: p80 - p10 },
    ],
  }
}

const BASHKA_MEAT: OptionGroup = {
  id: 'meat',
  title: 'نوع اللحمة',
  choices: [
    { id: 'chicken', label: 'دجاج', priceDelta: 0 },
    { id: 'beef', label: 'عجل', priceDelta: 2 },
  ],
}

function shawarma(
  id: string,
  name: string,
  meat: string,
  prices: [number, number, number],
  extra: Partial<Product> = {},
): Product {
  return {
    id,
    categoryId: 'shawarma',
    name,
    description: `${meat} متبل مع خس، بندورة، بصل وطحينة. اختار الخبز على ذوقك.`,
    image: wrapImg,
    basePrice: prices[0],
    priceFrom: true,
    optionGroups: [breadGroup(...prices)],
    addons: SANDWICH_ADDONS,
    removables: SHAWARMA_REMOVABLES,
    ...extra,
  }
}

function bashka(
  id: string,
  name: string,
  description: string,
  removables: string[],
  extra: Partial<Product> = {},
): Product {
  return {
    id,
    categoryId: 'bashka',
    name,
    description,
    image: bashkaImg,
    basePrice: 25,
    priceFrom: true,
    includes: ['بطاطا'],
    optionGroups: [BASHKA_MEAT],
    addons: MEAL_ADDONS,
    removables,
    ...extra,
  }
}

function arabi(
  id: string,
  name: string,
  prices: [number, number, number, number],
  extra: Partial<Product> = {},
): Product {
  return {
    id,
    categoryId: 'arabi',
    name,
    description: 'قطع شاورما عربي ملفوفة ومحمصة. تشمل مشروب، بطاطا والصوصات.',
    image: wrapImg,
    basePrice: prices[0],
    priceFrom: true,
    includes: ['مشروب', 'بطاطا', 'الصوصات'],
    optionGroups: [piecesGroup(...prices)],
    addons: MEAL_ADDONS,
    removables: ['مخلل', 'بصل'],
    ...extra,
  }
}

export const PRODUCTS: Product[] = [
  shawarma('shawarma-beef', 'شاورما عجل', 'لحمة عجل', [19, 23, 27], { popular: true, badge: 'الأكثر طلباً' }),
  shawarma('shawarma-chicken', 'شاورما دجاج', 'دجاج', [16, 20, 24], { popular: true }),
  shawarma('shawarma-turkey', 'شاورما حبش', 'حبش', [19, 23, 27]),

  bashka(
    'bashka-turkish',
    'باشكا تركي',
    'خبزة الباشكا، سويت شيلي صوص، مايونيز، بندورة، خس، مخلل، جبنة شيدر، جبنة موتزريلا.',
    ['مايونيز', 'بندورة', 'خس', 'مخلل'],
    { popular: true },
  ),
  bashka(
    'bashka-mexican',
    'باشكا مكسيكي',
    'خبزة الباشكا، مكسيكانو صوص، هالبينو، خس، بندورة، جبنة شيدر، جبنة موتزريلا.',
    ['هالبينو', 'خس', 'بندورة'],
  ),
  bashka('bashka-italian', 'باشكا ايطالي', 'خبزة الباشكا، وايت صوص، جبنة شيدر، جبنة موتزريلا، زيتون أسود.', [
    'زيتون أسود',
  ]),

  {
    id: 'schnitzel-baguette',
    categoryId: 'schnitzel',
    name: 'شنيتسل باجيت',
    description: 'شنيتسل دجاج مقرمش، خس، بندورة، مخلل، مايونيز.',
    image: schnitzelImg,
    basePrice: 25,
    popular: true,
    optionGroups: [],
    addons: SANDWICH_ADDONS,
    removables: ['خس', 'بندورة', 'مخلل', 'مايونيز'],
  },
  {
    id: 'schnitzel-rice',
    categoryId: 'schnitzel',
    name: 'وجبة شنيتسل مع أرز آسيوي',
    description: '4 قطع فيليه شنيتسل دجاج مقرمش مع أرز آسيوي.',
    image: schnitzelImg,
    basePrice: 35,
    optionGroups: [],
    addons: MEAL_ADDONS,
    removables: [],
  },

  arabi('arabi-mix', 'عربي مكس', [27, 33, 37, 120]),
  arabi('arabi-beef', 'عربي عجل', [29, 35, 39, 130]),
  arabi('arabi-chicken', 'عربي دجاج', [24, 28, 34, 110]),

  {
    id: 'inout-box',
    categoryId: 'boxes',
    name: 'IN OUT BOX',
    description: '40 قطعة عربي + 2 وجبة باشكا + بطاطا. مثالي للعزايم والسهرات.',
    image: boxImg,
    basePrice: 110,
    priceFrom: true,
    badge: 'للعيلة',
    includes: ['مشروب', 'بطاطا', 'الصوصات'],
    optionGroups: [
      {
        id: 'meat',
        title: 'نوع اللحمة',
        choices: [
          { id: 'chicken', label: 'دجاج', priceDelta: 0 },
          { id: 'mix', label: 'مكس', priceDelta: 5 },
          { id: 'beef', label: 'عجل', priceDelta: 10 },
        ],
      },
    ],
    addons: [{ id: 'drink', label: 'مشروب إضافي', price: 5 }],
    removables: [],
  },
]

const PRODUCT_BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]))

export function getProduct(id: string): Product | undefined {
  return PRODUCT_BY_ID.get(id)
}

export function productsInCategory(categoryId: CategoryId): Product[] {
  return PRODUCTS.filter((p) => p.categoryId === categoryId)
}

export const FEATURED_PRODUCT_ID = 'inout-box'
