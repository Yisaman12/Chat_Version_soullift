// ✏️ YOUR PACKAGES. Visitors choose one of these when they send a booking request,
// so they never type a price. The price is copied into the admin dashboard
// when you approve the request (you can still change it there).
//
// price:  per event day, as a number (no commas)
// includes: short bullet points shown on the card (can be left empty: [])
export const CURRENCY = 'ETB';       // currency shown everywhere
export const SHOW_PRICES = true;     // false = visitors see package names only, not the price

export const money = (n) => `${Math.round(n || 0).toLocaleString('en-US')} ${CURRENCY}`;

const packages = [
  {
    id: 'acoustic',
    name: 'Acoustic',
    price: 15000,
    description: 'Soft live music for ceremonies and dinners.',
    includes: ['Up to 3 members', '2 hours of music', 'Basic sound system'],
  },
  {
    id: 'full-band',
    name: 'Full Band',
    price: 40000,
    description: 'The complete Soul Lift experience.',
    includes: ['Full band', '3 hours of music', 'Sound and lights'],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 70000,
    description: 'For big weddings, concerts and corporate events.',
    includes: ['Full band + extra musicians', '4 hours of music', 'Full sound, lights and MC'],
  },
];

export default packages;