// The Love at First Bite menu, typed out from the printed menus on the old
// site (December 2026) so that it is real text Google and screen readers can
// read. When the menu or a price changes, change it here AND replace the menu
// images in src/assets/photos/food/. Allergen notes are deliberately not
// typed out: the page points people to the printed menu and the hatch.

export interface Dish {
  name: string;
  price: string;
  note?: string;
}

export const MENU: { title: string; dishes: Dish[] }[] = [
  {
    title: 'Mains',
    dishes: [
      { name: 'Jamaican BBQ chicken with rice and peas', price: '£12.50', note: 'Slow roasted BBQ chicken with coconut infused rice and kidney beans, served with coleslaw.' },
      { name: 'Caribbean BBQ burger and fries', price: '£10.50', note: 'Half pound all beef burger glazed in Caribbean BBQ sauce, in a brioche bun with lettuce, tomato, crispy onions, bacon and mayonnaise. Served with skin on fries.' },
      { name: 'Jamaican BBQ chicken loaded mac & cheese', price: '£10.50', note: 'Homemade baked macaroni cheese topped with Jamaican pulled BBQ chicken, spring onions, crispy onions and homemade BBQ sauce.' },
      { name: 'Curry goat with rice & peas', price: '£13.50', note: 'Slow cooked curry goat with coconut infused rice and kidney beans, plantain and coleslaw.' },
      { name: 'Crispy, crunchy fried prawn meal', price: '£14.50', note: 'King prawns in our 9 herbs and spice blend, with rice and peas, mac and cheese and coleslaw.' },
      { name: 'Jacket potato', price: '£6.50', note: 'With one topping: tuna mayo, beans, cheese, curry goat, jerk chicken or crispy onions. £2 per additional topping.' },
      { name: 'Veggie burger and fries', price: '£10.50', note: 'With lettuce, onions, tomatoes, crispy onions and our signature BBQ sauce.' },
      { name: "Hashley's mega platter", price: '£37.95', note: 'Crispy crunchy fried prawns, jerk chicken, curry goat, wings, two homemade Jamaican beef patties, plantain and coleslaw.' },
    ],
  },
  {
    title: 'Small plates',
    dishes: [
      { name: 'Crispy crunchy fried prawns', price: '£6.95', note: 'King prawns in a 9 herbs and spice blend, with homemade garlic mayonnaise.' },
      { name: 'Crispy fried chicken wings', price: '£5.95', note: 'Marinated wings in Korean, honey and lemon or salt and pepper coating.' },
      { name: 'Caribbean BBQ burger', price: '£7.50' },
      { name: 'Jerk chicken', price: '£6.95', note: 'Chicken thighs in a homemade jerk marinade, roasted to perfection.' },
      { name: 'Curry goat', price: '£6.95', note: 'Marinated in Jamaican curry powders and spices and slow cooked until tender.' },
      { name: 'Mac & cheese', price: '£6.95', note: 'Macaroni in a homemade mixed blend cheese sauce, baked.' },
      { name: 'Jamaican beef patties', price: '£4.00', note: 'Homemade puff pastry filled with beef mince, Jamaican herbs and spices.' },
      { name: 'Jerk chicken wrap', price: '£7.50' },
      { name: 'Fried chicken wrap', price: '£7.50' },
      { name: 'Fried chicken tenders', price: '£6.95', note: 'Three tenders coated in our 9 spice blend.' },
    ],
  },
  {
    title: 'Loaded flat breads',
    dishes: [
      { name: 'Curry goat loaded flat bread', price: '£8.95' },
      { name: 'Jerk chicken loaded flat bread', price: '£8.95' },
    ],
  },
  {
    title: 'Loaded fries',
    dishes: [
      { name: 'Jerk chicken loaded fries', price: '£8.95' },
      { name: 'Curry goat loaded fries', price: '£8.95' },
    ],
  },
  {
    title: 'Desserts',
    dishes: [{ name: 'Chocolate fudge cake and ice cream', price: '£5.95' }],
  },
  {
    title: 'Sides',
    dishes: [
      { name: 'Coleslaw', price: '£3' },
      { name: 'Skin on fries', price: 'Small £3, large £4' },
      { name: 'Plantain', price: '£3' },
      { name: 'Rice & peas', price: '£4' },
    ],
  },
  {
    title: 'Kids meals',
    dishes: [
      { name: 'Kids burger meal', price: '£5.50', note: 'A child-sized signature burger with chips.' },
      { name: 'Kids chicken tenders', price: '£5.50', note: 'Two chicken tenders with chips or mac and cheese.' },
    ],
  },
];
