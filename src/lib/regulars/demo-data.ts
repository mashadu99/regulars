// Local demo data. In the real app all of this comes from Supabase.

export type Cafe = {
  id: string;
  name: string;
  neighborhood: string;
  note: string;
  photo: string;
};

export type ChatMessage = { id: number; text: string; mine: boolean };

export type Tier = 'regular' | 'trying' | 'none';

export type Noise = 'quiet' | 'some' | 'lively';

export type Review = {
  id: string;
  cafeId: string;
  author: string;
  coffee: number;
  food: number;
  work: number;
  study: number;
  noise: Noise;
  text: string;
};

export type Person = {
  id: string;
  name: string;
  initials: string;
  color: 'clay' | 'sage' | 'sand';
  /** Answer to "How I like my coffee". */
  coffee: string;
  instagram: string;
  /** Demo visits this month, per cafe id. */
  visits: Record<string, number>;
  /** Demo only: whether this person already said yes to you. */
  saidYes: boolean;
  age: number;
  neighborhood: string;
  /** Path under public/. The file may be missing; <Face> falls back to initials. */
  photo: string;
  /** Demo only: whether this person looked at your profile today. */
  sawYouToday: boolean;
  /** Cafe id this person put themselves up at tonight. Not physical presence. */
  tonight: string | null;
  /** New in their neighborhood this month. */
  isNew: boolean;
};

export type Profile = {
  name: string;
  photos: string[];
  coffee: string;
  instagram: string;
  showOnWall: boolean;
  /** Empty until picked on first run. */
  neighborhood: string;
};

/** My own "Tonight" post. Valid only on `date` (local day). */
export type TonightUp = { cafeId: string; photo: string; date: string };

export function localDay(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export const neighborhoods = ['Florentin', 'Lev HaIr', 'Neve Tzedek', 'Kerem HaTeimanim', 'Rothschild', 'Old North', 'Jaffa'];

export type SwipeChoice = 'yes' | 'no';

export const visitGoal = 3;
export const maxPhotos = 3;

export const tierLabel: Record<Exclude<Tier, 'none'>, string> = {
  regular: 'Regular',
  trying: 'Trying it out',
};

export const noiseLabel: Record<Noise, string> = {
  quiet: 'Quiet',
  some: 'Some chatter',
  lively: 'Lively',
};

export function tierFor(count: number): Tier {
  if (count >= visitGoal) return 'regular';
  if (count > 0) return 'trying';
  return 'none';
}

export const starterCafes: Cafe[] = [
  {
    id: 'harabi',
    name: 'Café Harabi',
    neighborhood: 'Tel Aviv',
    note: 'Window seat, long coffee',
    photo: 'https://images.unsplash.com/photo-1453614512568-c4024d13c247?auto=format&fit=crop&w=960&q=80',
  },
  {
    id: 'nachmani',
    name: 'Café Nachmani',
    neighborhood: 'Lev HaIr',
    note: 'Late-afternoon light',
    photo: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=960&q=80',
  },
  {
    id: 'bialik',
    name: 'Bialik House',
    neighborhood: 'Kerem HaTeimanim',
    note: 'Something sweet on the side',
    photo: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=960&q=80',
  },
  {
    id: 'rothschild',
    name: 'The Boulevard',
    neighborhood: 'Rothschild',
    note: 'A little buzz, a lot of calm',
    photo: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=960&q=80',
  },
  {
    id: 'jaffa',
    name: 'Alley Espresso',
    neighborhood: 'Jaffa',
    note: 'A quick espresso and a slow walk',
    photo: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=960&q=80',
  },
];

export const people: Person[] = [
  { id: 'noa', name: 'Noa', initials: 'N', color: 'clay', age: 29, neighborhood: 'Florentin', photo: '/people/noa.jpg', coffee: 'Oat flat white, extra hot, and a corner table for my laptop.', instagram: 'noa.writes', visits: { harabi: 2, nachmani: 2 }, saidYes: true, sawYouToday: true, tonight: null, isNew: false },
  { id: 'dan', name: 'Dan', initials: 'D', color: 'sage', age: 34, neighborhood: 'Lev HaIr', photo: '/people/dan.jpg', coffee: 'Double espresso. Then a croissant. Then another espresso.', instagram: 'dan.bakes', visits: { harabi: 4 }, saidYes: true, sawYouToday: false, tonight: 'harabi', isNew: false },
  { id: 'maya', name: 'Maya', initials: 'M', color: 'sand', age: 27, neighborhood: 'Neve Tzedek', photo: '/people/maya.jpg', coffee: 'Long black and a book I keep meaning to finish.', instagram: 'maya.reads', visits: { nachmani: 4, harabi: 1 }, saidYes: false, sawYouToday: false, tonight: 'nachmani', isNew: false },
  { id: 'jules', name: 'Jules', initials: 'J', color: 'clay', age: 31, neighborhood: 'Rothschild', photo: '/people/jules.jpg', coffee: 'Iced latte, even in January. Always on the patio.', instagram: 'jules.outside', visits: { nachmani: 1, harabi: 3 }, saidYes: true, sawYouToday: false, tonight: null, isNew: false },
  { id: 'alex', name: 'Alex', initials: 'A', color: 'sage', age: 38, neighborhood: 'Old North', photo: '/people/alex.jpg', coffee: 'Filter coffee, first thing, no talking until it is gone.', instagram: 'alex.mornings', visits: { nachmani: 3, bialik: 2 }, saidYes: true, sawYouToday: true, tonight: null, isNew: false },
  { id: 'tamar', name: 'Tamar', initials: 'T', color: 'sand', age: 26, neighborhood: 'Kerem HaTeimanim', photo: '/people/tamar.jpg', coffee: 'Cortado and a sketchbook by the window.', instagram: 'tamar.draws', visits: { bialik: 3, nachmani: 1, jaffa: 2 }, saidYes: false, sawYouToday: false, tonight: 'bialik', isNew: false },
  { id: 'yael', name: 'Yael', initials: 'Y', color: 'sage', age: 32, neighborhood: 'Jaffa', photo: '/people/yael.jpg', coffee: 'Cappuccino, no sugar, and whatever just came out of the oven.', instagram: 'yael.frames', visits: { rothschild: 3, jaffa: 1 }, saidYes: true, sawYouToday: true, tonight: null, isNew: false },
  { id: 'omer', name: 'Omer', initials: 'O', color: 'clay', age: 29, neighborhood: 'Jaffa', photo: '/people/omer.jpg', coffee: 'Cold brew and a long phone call with my mom.', instagram: 'omer.rides', visits: { harabi: 3, jaffa: 4 }, saidYes: false, sawYouToday: true, tonight: 'harabi', isNew: false },
  { id: 'shira', name: 'Shira', initials: 'S', color: 'sand', age: 24, neighborhood: 'Lev HaIr', photo: '/people/shira.jpg', coffee: 'Iced oat latte. I will defend it.', instagram: 'shira.plants', visits: { nachmani: 5, harabi: 1 }, saidYes: true, sawYouToday: false, tonight: 'nachmani', isNew: true },
  { id: 'itai', name: 'Itai', initials: 'I', color: 'sage', age: 36, neighborhood: 'Kerem HaTeimanim', photo: '/people/itai.jpg', coffee: 'Turkish coffee with cardamom, the way my grandfather made it.', instagram: 'itai.cooks', visits: { jaffa: 3, bialik: 1 }, saidYes: false, sawYouToday: false, tonight: 'jaffa', isNew: false },
  { id: 'neta', name: 'Neta', initials: 'N', color: 'clay', age: 41, neighborhood: 'Neve Tzedek', photo: '/people/neta.jpg', coffee: 'Flat white, window seat, crossword in pen.', instagram: 'neta.draws', visits: { harabi: 5 }, saidYes: false, sawYouToday: false, tonight: null, isNew: false },
  { id: 'yoni', name: 'Yoni', initials: 'Y', color: 'sand', age: 23, neighborhood: 'Florentin', photo: '/people/yoni.jpg', coffee: 'Whatever is cheapest, then a second one.', instagram: 'yoni.plays', visits: { rothschild: 1 }, saidYes: true, sawYouToday: true, tonight: null, isNew: true },
  { id: 'michal', name: 'Michal', initials: 'M', color: 'sage', age: 35, neighborhood: 'Old North', photo: '/people/michal.jpg', coffee: 'Espresso standing up. I have places to be.', instagram: 'michal.runs', visits: { rothschild: 4 }, saidYes: false, sawYouToday: false, tonight: null, isNew: false },
  { id: 'amit', name: 'Amit', initials: 'A', color: 'clay', age: 28, neighborhood: 'Rothschild', photo: '/people/amit.jpg', coffee: 'Pour-over, and yes, I will ask about the beans.', instagram: 'amit.brews', visits: { harabi: 2, nachmani: 3 }, saidYes: false, sawYouToday: false, tonight: null, isNew: true },
];

/** Everyone who has been to this cafe this month, Regulars first. */
export function membersOf(cafeId: string) {
  return people.filter((person) => (person.visits[cafeId] ?? 0) > 0).sort((a, b) => b.visits[cafeId] - a.visits[cafeId]);
}

export const demoReviews: Review[] = [
  { id: 'r1', cafeId: 'harabi', author: 'Noa', coffee: 5, food: 3, work: 5, study: 4, noise: 'quiet', text: 'Plenty of outlets and nobody rushes you. The pastries are fine, the coffee is the reason to come.' },
  { id: 'r2', cafeId: 'harabi', author: 'Dan', coffee: 4, food: 5, work: 3, study: 3, noise: 'some', text: 'Best croissant in the area. Gets busier after 11.' },
  { id: 'r3', cafeId: 'nachmani', author: 'Maya', coffee: 4, food: 4, work: 3, study: 4, noise: 'quiet', text: 'Calm in the afternoon, good light for reading.' },
  { id: 'r4', cafeId: 'nachmani', author: 'Alex', coffee: 5, food: 3, work: 4, study: 4, noise: 'some', text: 'Filter coffee done right. Small tables, so not ideal for big laptops.' },
  { id: 'r5', cafeId: 'bialik', author: 'Tamar', coffee: 4, food: 5, work: 2, study: 2, noise: 'lively', text: 'Lovely for a slow breakfast, too loud for focus.' },
  { id: 'r6', cafeId: 'jaffa', author: 'Tamar', coffee: 5, food: 2, work: 2, study: 2, noise: 'some', text: 'Standing room espresso. Great coffee, nowhere to sit for long.' },
];

export function averageOf(reviews: Review[], key: 'coffee' | 'food' | 'work' | 'study') {
  if (reviews.length === 0) return null;
  return reviews.reduce((sum, review) => sum + review[key], 0) / reviews.length;
}

export function commonNoise(reviews: Review[]): Noise | null {
  if (reviews.length === 0) return null;
  const counts: Record<Noise, number> = { quiet: 0, some: 0, lively: 0 };
  reviews.forEach((review) => { counts[review.noise] += 1; });
  return (Object.keys(counts) as Noise[]).reduce((best, noise) => (counts[noise] > counts[best] ? noise : best), 'quiet');
}
