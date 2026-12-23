import { membersOf, tierFor } from '@/lib/regulars/demo-data';

/** A cafe's head count, used wherever it is shown. Includes me when I'm visible and have a stamp there. */
export function communityCounts(cafeId: string, myStamps: number, visible: boolean) {
  const members = membersOf(cafeId);
  const myTier = visible ? tierFor(myStamps) : 'none';
  return {
    total: members.length + (myTier === 'none' ? 0 : 1),
    regulars: members.filter((p) => tierFor(p.visits[cafeId]) === 'regular').length + (myTier === 'regular' ? 1 : 0),
    myTier,
  };
}
