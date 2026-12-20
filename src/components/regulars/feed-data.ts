import { people, tierFor, type Cafe, type Person, type Tier } from '@/lib/regulars/demo-data';

const photoIds = [
  'photo-1495474472287-4d71bcdd2085',
  'photo-1509042239860-f550ce710b93',
  'photo-1442512595331-e89e73853f31',
  'photo-1447933601403-0c6688de566e',
  'photo-1461023058943-07fcbe16d735',
  'photo-1511920170033-f8396924c348',
  'photo-1514432324607-a09d9b4aefdd',
  'photo-1541167760496-1628856ab772',
  'photo-1498804103079-a6351b050096',
  'photo-1521017432531-fbd92d768814',
  'photo-1459755486867-b55449bb39ff',
  'photo-1507133750040-4a8f57021571',
];

const captions = [
  'Window seat, long coffee.',
  'Second cortado before noon. No regrets.',
  'The croissant won.',
  'Quiet corner, good book.',
  'Same table, same order, still perfect.',
  'Iced, because it is Tel Aviv.',
  'Slow morning, no plans.',
  'Flat white and a lot of sun.',
  'Someone left a sketch on my table. Keeping it.',
  'Filter coffee, first thing, no talking.',
  'Afternoon light is doing the most.',
  'Tried the cardamom one. Yes.',
  'Laptop closed for once.',
  'Espresso, then a walk.',
  'The regulars know the good table.',
  'Rain outside, oat latte inside.',
];

/** The cafes where this person has stamped a visit, strongest first. */
function cafesOf(person: Person) {
  return Object.entries(person.visits).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export type FeedPost = {
  id: string;
  /** Demo person id, or 'me' for the user's own post. */
  authorId: string;
  cafeId: string;
  photo: string;
  caption: string;
  /** Coarse only. Never an exact time. */
  when: 'This week' | 'Last week';
  baseLikes: number;
  mine?: boolean;
};

export type MyPost = { id: string; cafeId: string; photo: string; caption: string };

export const maxCaption = 100;

/** Endless, deterministic posts built from demo people x their cafes x captions. */
export function postAt(index: number, myCafeIds: string[]): FeedPost | null {
  const authors = people.filter((p) => cafesOf(p).some((id) => myCafeIds.includes(id)));
  if (authors.length === 0) return null;
  const seed = hash(`post-${index}`);
  const person = authors[(index + (seed % 3)) % authors.length];
  const shared = cafesOf(person).filter((id) => myCafeIds.includes(id));
  const cafeId = shared[(seed >>> 3) % shared.length];
  const photoId = photoIds[(seed >>> 5) % photoIds.length];
  return {
    id: `g-${index}`,
    authorId: person.id,
    cafeId,
    photo: `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=900&q=75`,
    caption: captions[(seed >>> 8) % captions.length],
    when: index < 7 || (seed >>> 12) % 4 === 0 ? 'This week' : 'Last week',
    baseLikes: 4 + ((seed >>> 14) % 37),
  };
}

export function myPostToFeed(post: MyPost): FeedPost {
  return { id: post.id, authorId: 'me', cafeId: post.cafeId, photo: post.photo, caption: post.caption, when: 'This week', baseLikes: 0, mine: true };
}

/** Demo only: how long you two have both been regulars. Derived, no dates. */
export function togetherLine(person: Person, myCount: (cafeId: string) => number, myCafes: Cafe[]) {
  const cafe = myCafes.find((c) => (person.visits[c.id] ?? 0) > 0);
  if (!cafe) return null;
  const bothRegular = tierFor(myCount(cafe.id)) === 'regular' && tierFor(person.visits[cafe.id]) === 'regular';
  if (!bothRegular) return `You both go to ${cafe.name}`;
  const weeks = 2 + (hash(`${person.id}-${cafe.id}`) % 9);
  return `Both regulars at ${cafe.name} for ${weeks} weeks`;
}

export function tierOf(person: Person, cafeId: string): Tier {
  return tierFor(person.visits[cafeId] ?? 0);
}

/** Demo only: people who say yes back some time after you nod. */
export const nodsBackLater = new Set(['maya']);
