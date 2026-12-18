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
};

export type Profile = {
  name: string;
  photos: string[];
  coffee: string;
  instagram: string;
  showOnWall: boolean;
};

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
  { id: 'noa', name: 'Noa', initials: 'N', color: 'clay', coffee: 'Oat flat white, extra hot, and a corner table for my laptop.', instagram: 'noa.writes', visits: { harabi: 2, nachmani: 2 }, saidYes: true },
  { id: 'dan', name: 'Dan', initials: 'D', color: 'sage', coffee: 'Double espresso. Then a croissant. Then another espresso.', instagram: 'dan.bakes', visits: { harabi: 4 }, saidYes: true },
  { id: 'maya', name: 'Maya', initials: 'M', color: 'sand', coffee: 'Long black and a book I keep meaning to finish.', instagram: 'maya.reads', visits: { nachmani: 4, harabi: 1 }, saidYes: false },
  { id: 'jules', name: 'Jules', initials: 'J', color: 'clay', coffee: 'Iced latte, even in January. Always on the patio.', instagram: 'jules.outside', visits: { nachmani: 1, harabi: 3 }, saidYes: true },
  { id: 'alex', name: 'Alex', initials: 'A', color: 'sage', coffee: 'Filter coffee, first thing, no talking until it is gone.', instagram: 'alex.mornings', visits: { nachmani: 3, bialik: 2 }, saidYes: true },
  { id: 'tamar', name: 'Tamar', initials: 'T', color: 'sand', coffee: 'Cortado and a sketchbook by the window.', instagram: 'tamar.draws', visits: { bialik: 3, nachmani: 1, jaffa: 2 }, saidYes: false },
];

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
