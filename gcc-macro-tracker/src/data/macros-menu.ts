import type { Food, MealKey } from '../types';

export interface MenuFood extends Food { slots: MealKey[] }

const makeMeal = (
  id: string, name: string, category: string, grams: number,
  calories: number, protein: number, carbs: number, fat: number,
  fiber: number, slots: MealKey[], nameAr = ''
): MenuFood => ({
  id: 'macros-' + id, name_en: name, name_ar: nameAr, name_ar_missing: !nameAr,
  aliases: [], category, brand: 'MACROS', slots,
  servings: [{ label_en: '1 MACROS serving', label_ar: 'حصة واحدة', grams, is_default: true }, { label_en: '100 g', label_ar: '١٠٠ غرام', grams: 100, is_default: false }],
  per100g: {
    calories: calories * 100 / grams, protein: protein * 100 / grams,
    carbs: carbs * 100 / grams, fat: fat * 100 / grams,
    fiber: fiber * 100 / grams, sugar: 0, sodium: 0
  },
  barcode: null, countries: ['BH'], source: 'estimated', source_ref: null,
  verified: false, last_updated: '2026-12-10'
});

// MACROS recipe values are launch estimates. Replace with kitchen-tested recipe costing
// and nutrition calculations before presenting them as final/verified values.
export const macrosMenu: MenuFood[] = [
  makeMeal('spicy-tuna-toastie','Spicy Tuna Toastie','Toasties',260,390,29,42,11,3,['breakfast','lunch'],'توستي التونة الحار'),
  makeMeal('mac-cheese-honey-bbq-chicken','Mac & Cheese with Honey BBQ Chicken','Pasta & comfort meals',360,560,38,58,18,3,['lunch','dinner']),
  makeMeal('beef-bolognese','Beef Bolognese','Pasta & comfort meals',350,510,34,55,16,5,['lunch','dinner']),
  makeMeal('chicken-rose-pasta','Chicken Rosé Pasta','Pasta & comfort meals',350,525,39,54,15,3,['lunch','dinner']),
  makeMeal('american-beef-burger','American Beef Burger','Burgers',320,590,35,48,29,3,['lunch','dinner']),
  makeMeal('butter-chicken-rice','Butter Chicken with Rice','Rice bowls',380,560,39,66,13,3,['lunch','dinner'],'دجاج بالزبدة مع الأرز'),
  makeMeal('chicken-chilli-rice','Chicken Chilli with Rice','Rice bowls',380,495,40,62,9,4,['lunch','dinner']),
  makeMeal('beef-burrito-bowl','Beef Burrito Bowl','Bowls',380,545,36,61,16,8,['lunch','dinner']),
  makeMeal('chicken-burrito-bowl','Chicken Burrito Bowl','Bowls',380,505,42,60,10,8,['lunch','dinner']),
  makeMeal('loaded-nacho-fries','Loaded Nacho Fries','Sides & comfort meals',300,520,22,55,24,5,['lunch','dinner']),
  makeMeal('korean-glazed-chicken-fries','Korean Glazed Chicken Bites & Air-Baked Fries','Sides & comfort meals',360,545,38,58,14,5,['lunch','dinner']),
  makeMeal('healthy-shawarma','Healthy Chicken Shawarma','Wraps',300,430,36,43,12,4,['lunch','dinner'],'شاورما دجاج صحية'),
  makeMeal('chicken-twister','Chicken Twister','Wraps',290,465,34,46,14,3,['lunch','dinner']),
  makeMeal('meatballs-rice','Meatballs & Rice','Rice bowls',380,535,35,61,13,3,['lunch','dinner']),
  makeMeal('turkish-kofta','Cheese-Stuffed Turkish Kofta','Meats & grills',320,565,39,20,31,2,['lunch','dinner']),
  makeMeal('beef-broccoli','Beef & Broccoli with Gravy','Rice bowls',360,465,38,48,12,5,['lunch','dinner']),
  makeMeal('beef-kabsa','Beef Kabsa','GCC favourites',390,590,36,68,17,3,['lunch','dinner'],'كبسة لحم'),
  makeMeal('chicken-bukhari','Chicken Bukhari','GCC favourites',390,555,39,67,12,3,['lunch','dinner'],'بخاري دجاج'),
  makeMeal('potato-lasagna','Healthy Potato Lasagna / Moussaka','Oven-baked meals',350,440,31,43,14,6,['lunch','dinner']),
  makeMeal('gochujang-beef-noodles','Gochujang Beef Noodles','Noodles',360,555,34,66,17,4,['lunch','dinner']),
  makeMeal('brownie','MACROS Brownie','Snacks',40,155,3,21,7,2,['snacks'],'براوني'),
  makeMeal('mini-eclair','Mini Éclair','Snacks',40,115,3,13,6,0.5,['snacks'],'إكلير صغير'),
  makeMeal('green-salad','Green Salad','Snacks',120,85,3,12,3,4,['snacks'],'سلطة خضراء'),
  makeMeal('energy-ball','Energy Ball','Snacks',35,135,4,15,7,3,['snacks'],'كرات الطاقة')
];
