// Business facts. Change them here, never in a page.
import diarypulse from './data/diarypulse.json';
export const SITE_URL = 'https://www.the-cock.co.uk';
import site from './data/site.json';
// See astro.config.mjs: the same rule, kept in step by hand.
export const LIVE = process.env.SITE_LIVE === 'true' || (site.live === true && process.env.SITE_LIVE !== 'false');

export const BUSINESS = {
  name: 'The Cock',
  fullName: 'The Cock Freehouse',
  strapline: 'Like pubs used to be',
  street: '28 Norwich Street',
  town: 'Dereham',
  county: 'Norfolk',
  postcode: 'NR19 1BX',
  phoneDisplay: '01362 693393',
  phoneIntl: '+44 1362 693393',
  phoneHref: 'tel:+441362693393',
  email: 'enquire@the-cock.co.uk',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=The+Cock%2C+28+Norwich+Street%2C+Dereham+NR19+1BX',
  mapsEmbed: 'https://www.google.com/maps?q=The+Cock%2C+28+Norwich+Street%2C+Dereham+NR19+1BX&output=embed',
};

// Table bookings are taken by the kitchen's own booking page.
export const TABLE_BOOKING_URL = 'https://kuulseats.com/book/4261';

// Cock Rewards is run on PerkPulse. This is the public join link.
export const REWARDS_JOIN_URL = 'https://perkpulse.pubpulse.co.uk/J/the-cock';

// The Roosters Room enquiry form is DiaryPulse's public widget, and the events
// diary reads DiaryPulse's events feed at the same address. The "Direct link"
// from DiaryPulse > Settings > Enquiry widget goes in src/data/diarypulse.json
// (one place, because scripts/sync-events.mjs reads it too). While it is empty
// the Roosters page shows phone and email instead of the form, and the events
// come only from src/data/events.json.
export const DIARYPULSE_WIDGET_URL: string = diarypulse.widgetUrl;

export const GLENDOWER_URL = 'https://www.glendowerbb.com';
export const DRAYMANS_URL = 'https://www.glendowerbb.com/draymans-rest';

export const PUBPULSE = {
  name: 'PubPulse',
  url: 'https://pubpulse.co.uk/',
  strapline: 'apps for better pub management',
};

/** Pub opening hours, as shown in the footer. open/close are 24h for Google. */
export const OPENING = [
  { day: 'Monday', label: '3.30pm to 8pm', open: '15:30', close: '20:00' },
  { day: 'Tuesday', label: '12 noon to 9pm', open: '12:00', close: '21:00' },
  { day: 'Wednesday', label: '11am to 10pm', open: '11:00', close: '22:00' },
  { day: 'Thursday', label: '11am to 10pm', open: '11:00', close: '22:00' },
  { day: 'Friday', label: '11am to 11pm', open: '11:00', close: '23:00' },
  { day: 'Saturday', label: '11am to 11pm+', open: '11:00', close: '23:00' },
  { day: 'Sunday', label: '12 noon to 8pm', open: '12:00', close: '20:00' },
];

export const FOOD_HOURS = [
  { day: 'Monday', label: 'Closed' },
  { day: 'Tuesday to Thursday', label: '12 noon to 8pm' },
  { day: 'Friday and Saturday', label: '12 noon to 9pm' },
  { day: 'Sunday', label: '12 noon to 4pm' },
];

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about-us', label: 'About' },
  { href: '/ourfood', label: 'Food' },
  { href: '/events', label: 'Events' },
  { href: '/live-music', label: 'Live Music' },
  { href: '/roosters-events-room', label: 'Roosters Room' },
  { href: '/stay', label: 'Stay' },
  { href: '/rewards', label: 'Rewards' },
  { href: '/job-opportunities', label: 'Jobs' },
  { href: '/contact', label: 'Contact' },
];

export const mailto = (subject: string) => `mailto:${BUSINESS.email}?subject=${encodeURIComponent(subject)}`;
