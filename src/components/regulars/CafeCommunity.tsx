'use client';

import { useState } from 'react';
import { ArrowLeft, Check, Plus } from 'lucide-react';
import {
  membersOf,
  people,
  tierFor,
  visitGoal,
  type Cafe,
  type Person,
  type Profile,
  type TonightUp,
} from '@/lib/regulars/demo-data';
import { Face, PersonFace, myInitial } from './Face';
import { PersonModal, type NodState } from './PersonModal';
import { communityCounts } from './community';
import { myPostToFeed, postAt, type FeedPost, type MyPost } from './feed-data';

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

function PostThumb({ post, author }: { post: FeedPost; author: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <figure className="cafe-post">
      {broken ? <div className="post-photo-fallback" /> : <img src={post.photo} alt="" loading="lazy" onError={() => setBroken(true)} />}
      <figcaption><strong>{author}</strong> {post.caption}</figcaption>
    </figure>
  );
}

export function CafeCommunity({
  cafe,
  isMine,
  profile,
  count,
  tonightUp,
  myPosts,
  nodState,
  onBack,
  onAdd,
  onStamp,
  onNod,
  onOpenNotes,
  children,
}: {
  cafe: Cafe;
  isMine: boolean;
  profile: Profile;
  /** My stamps here this month. */
  count: number;
  tonightUp: TonightUp | null;
  myPosts: MyPost[];
  nodState: (personId: string) => NodState;
  onBack: () => void;
  onAdd: () => void;
  onStamp: () => void;
  onNod: (personId: string) => void;
  onOpenNotes: (personId: string) => void;
  /** Reviews, shown last. */
  children: React.ReactNode;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const members = membersOf(cafe.id);
  const regulars = members.filter((p) => tierFor(p.visits[cafe.id]) === 'regular');
  const trying = members.filter((p) => tierFor(p.visits[cafe.id]) === 'trying');
  const { total, regulars: totalRegulars, myTier } = communityCounts(cafe.id, count, profile.showOnWall);
  const meTonight = profile.showOnWall && tonightUp?.cafeId === cafe.id ? tonightUp : null;
  const tonight = people.filter((p) => p.tonight === cafe.id).sort((a, b) => (b.visits[cafe.id] ?? 0) - (a.visits[cafe.id] ?? 0));
  const left = visitGoal - count;
  const posts = [
    ...myPosts.filter((p) => p.cafeId === cafe.id).map(myPostToFeed),
    ...Array.from({ length: 6 }).flatMap((_, i) => postAt(i, [cafe.id]) ?? []),
  ].slice(0, 6);
  const open = people.find((p) => p.id === openId);

  const tile = (person: Person) => (
    <li key={person.id}>
      <button className="face-tile" onClick={() => setOpenId(person.id)} aria-label={`Open ${person.name}’s profile`}>
        <PersonFace person={person} />
        <span>{person.name}</span>
      </button>
    </li>
  );
  const meTile = (
    <li key="me">
      <div className="face-tile">
        <Face src={profile.photos[0]} initials={myInitial(profile)} color="sand" />
        <span>You</span>
      </div>
    </li>
  );

  return (
    <div className="community">
      <header className="community-hero" style={{ backgroundImage: `linear-gradient(to top, rgba(20, 24, 56, .92), rgba(20, 24, 56, .25)), url("${cafe.photo}")` }}>
        <button className="hero-back" onClick={onBack} aria-label="Back"><ArrowLeft size={20} /></button>
        <div>
          <h1>{cafe.name}</h1>
          <p>{plural(total, 'person', 'people')} · {plural(totalRegulars, 'Regular', 'Regulars')}</p>
          <p className="community-note">{cafe.neighborhood} · {cafe.note}</p>
          {isMine
            ? <button className="visit-button" onClick={onStamp}><Check size={16} /> Stamp it</button>
            : <button className="visit-button" onClick={onAdd}><Plus size={16} /> Add to my places</button>}
        </div>
      </header>

      <section>
        <h2 className="block-title">Tonight</h2>
        <p className="block-sub">People who put themselves up today. It doesn’t mean they’re there.</p>
        {!meTonight && tonight.length === 0 ? <p className="no-results">Nobody has put themselves up yet.</p> : (
          <ul className="tonight-row">
            {meTonight && (
              <li>
                <div className="face-tile">
                  <Face src={meTonight.photo} initials={myInitial(profile)} color="sand" />
                  <span>You</span>
                </div>
              </li>
            )}
            {tonight.map(tile)}
          </ul>
        )}
      </section>

      <section>
        <h2 className="block-title">Regulars</h2>
        {totalRegulars === 0
          ? <p className="no-results">No Regulars yet this month.</p>
          : <ul className="face-grid">{myTier === 'regular' && meTile}{regulars.map(tile)}</ul>}
        {(trying.length > 0 || myTier === 'trying') && (
          <>
            <h2 className="block-title">Trying it out</h2>
            <ul className="face-grid">{myTier === 'trying' && meTile}{trying.map(tile)}</ul>
          </>
        )}
        <p className="sample-note dark">Sample people, for the demo.</p>
      </section>

      <section className="progress-card" aria-label="Your progress">
        <div className="visit-track" aria-label={`${Math.min(count, visitGoal)} of ${visitGoal} visits this month`}>
          {Array.from({ length: visitGoal }).map((_, step) => (
            <span key={step} className={step < count ? 'stamp filled' : 'stamp'}>{step < count && <Check size={15} strokeWidth={2.6} aria-hidden="true" />}</span>
          ))}
        </div>
        <p>{left > 0 ? `${plural(left, 'more visit', 'more visits')} and you’re a Regular here. Regulars show up first.` : 'You’re a Regular here. Regulars show up first.'}</p>
      </section>

      {posts.length > 0 && (
        <section>
          <h2 className="block-title">Recent cups</h2>
          <div className="cafe-posts">
            {posts.map((post) => <PostThumb key={post.id} post={post} author={post.mine ? 'You' : people.find((p) => p.id === post.authorId)?.name ?? ''} />)}
          </div>
        </section>
      )}

      <section>
        <h2 className="block-title">Reviews</h2>
        {children}
      </section>

      {open && (
        <PersonModal
          person={open}
          placeLine={(open.visits[cafe.id] ?? 0) > 0 ? `${tierFor(open.visits[cafe.id]) === 'regular' ? 'Regular' : 'Trying it out'} at ${cafe.name}` : `Lives in ${open.neighborhood}`}
          state={nodState(open.id)}
          onNod={() => onNod(open.id)}
          onOpenNotes={() => onOpenNotes(open.id)}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}
