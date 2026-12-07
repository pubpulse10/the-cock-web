// Title and meta description for every page. These are the 12 pages of the
// site; the sitemap and the link checker are both built from this list.

export interface PageSeo {
  title: string;
  description: string;
}

export const SEO: Record<string, PageSeo> = {
  '/': {
    title: 'The Cock, Dereham | Real Ale Freehouse & Live Music',
    description:
      'The Cock is a traditional real ale freehouse in the centre of Dereham, Norfolk: cask and craft ales, Caribbean food, regular live music and a dog-friendly welcome.',
  },
  '/about-us': {
    title: 'About The Cock Freehouse, Dereham',
    description:
      'A proper pub in a listed building of 1695 in Dereham, Norfolk. No screens or fruit machines: great ales, good company and an award-winning welcome.',
  },
  '/ourfood': {
    title: 'Food at The Cock | Caribbean Street Food in Dereham',
    description:
      'Love at First Bite serves Caribbean street food from the kitchen hatch at The Cock, Dereham. Eat in or take away, Tuesday to Sunday from 12 noon. See the menu.',
  },
  '/events': {
    title: "What's On at The Cock, Dereham | Events Diary",
    description:
      'Live music, quiz nights, comedy and special events at The Cock in Dereham, Norfolk. See what is coming up at the pub.',
  },
  '/past-events': {
    title: 'Past Events at The Cock, Dereham | Bands, Festivals & Quiz Nights',
    description:
      'Every band, festival, quiz and party at The Cock in Dereham since 2023: who played, and when.',
  },
  '/live-music': {
    title: 'Live Music in Dereham at The Cock',
    description:
      'Live music at The Cock, Dereham: sessions most Sunday afternoons, bands in the bar and on the courtyard stage. Bands and solo artists, get in touch to play.',
  },
  '/roosters-events-room': {
    title: 'Roosters Events Room | Function Room Hire in Dereham',
    description:
      'Hire the Roosters Events Room at The Cock, Dereham. Seats 40, with a 75-inch TV, sound system and catering. Parties, wakes, meetings and club nights.',
  },
  '/stay': {
    title: 'Stay at The Cock | Draymans Rest Apartment, Dereham',
    description:
      'Draymans Rest is a self-catering apartment in the grounds of The Cock in Dereham town centre. Sleeps 4 plus 2, pets and children welcome.',
  },
  '/rewards': {
    title: "Cock Rewards | Your First Drink's On Us",
    description:
      'Join Cock Rewards, the free loyalty card at The Cock in Dereham. Sign up in under a minute and your first drink is on us. No app to install.',
  },
  '/job-opportunities': {
    title: 'Jobs at The Cock, Dereham | Bar Staff',
    description:
      'Work at The Cock, an award-winning traditional pub in Dereham, Norfolk. We are always looking for experienced bar staff.',
  },
  '/contact': {
    title: 'Contact The Cock, Dereham | Opening Hours & Directions',
    description:
      'Find The Cock at 28 Norwich Street, Dereham NR19 1BX. Phone 01362 693393. Opening hours, food service hours and directions.',
  },
  '/terms': {
    title: 'Terms & Offers | The Cock, Dereham',
    description:
      'The small print for offers at The Cock, Dereham: how the draught pints loyalty card promotion works.',
  },
};

export const PAGES = Object.keys(SEO);
