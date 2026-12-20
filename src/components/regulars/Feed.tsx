'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Check, Hand, Heart, MessageCircle, Plus, X } from 'lucide-react';
import { people, tierFor, tierLabel, type Cafe, type Person } from '@/lib/regulars/demo-data';
import { ProfileCard } from './MeetDeck';
import { readPhoto } from './ProfileEditor';
import { maxCaption, myPostToFeed, postAt, togetherLine, type FeedPost, type MyPost } from './feed-data';

export type NodInboxItem = { personId: string; cafeName: string };

type Props = {
  myCafes: Cafe[];
  allCafes: Cafe[];
  myPosts: MyPost[];
  likes: Record<string, true>;
  inbox: NodInboxItem[];
  profileName: string;
  profilePhoto?: string;
  myCount: (cafeId: string) => number;
  nodState: (personId: string) => 'open' | 'nodded' | 'connected';
  onLike: (postId: string, on?: boolean) => void;
  onNod: (personId: string) => void;
  onOpenNotes: (personId: string) => void;
  onPost: (draft: Omit<MyPost, 'id'>) => void;
};

const batch = 6;

function Heartburst({ show }: { show: boolean }) {
  return show ? <span className="heart-burst" aria-hidden="true"><Heart size={84} fill="currentColor" strokeWidth={0} /></span> : null;
}

function NodButton({ state, onNod, onOpenNotes, name }: { state: 'open' | 'nodded' | 'connected'; onNod: () => void; onOpenNotes: () => void; name: string }) {
  if (state === 'connected') return <button className="nod-button connected" onClick={onOpenNotes}><MessageCircle size={16} /> Notes</button>;
  if (state === 'nodded') return <button className="nod-button done" disabled aria-label={`You nodded at ${name}`}><Check size={16} /> Nodded</button>;
  return <button className="nod-button" onClick={onNod} aria-label={`Nod at ${name}`}><Hand size={16} /> Nod</button>;
}

export function Feed(props: Props) {
  const { myCafes, allCafes, myPosts, likes, inbox, myCount, nodState, onNod, onOpenNotes, onPost } = props;
  const [count, setCount] = useState(8);
  const [composing, setComposing] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [inboxOpen, setInboxOpen] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const cafeIds = useMemo(() => myCafes.map((c) => c.id), [myCafes]);
  const cafeName = (id: string) => allCafes.find((c) => c.id === id)?.name ?? 'Cafe';

  const posts = useMemo(() => {
    const generated: FeedPost[] = [];
    for (let i = 0; i < count; i += 1) {
      const post = postAt(i, cafeIds);
      if (post) generated.push(post);
    }
    return [...myPosts.map(myPostToFeed), ...generated];
  }, [count, cafeIds, myPosts]);

  const canLoadMore = cafeIds.length > 0;
  useEffect(() => {
    const node = sentinel.current;
    if (!node || !canLoadMore) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setCount((n) => n + batch);
    }, { rootMargin: '700px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, count]);

  const profilePerson = people.find((p) => p.id === profileId);

  return (
    <div className="feed">
      <div className="feed-compose">
        <button className="compose-button" onClick={() => setComposing(true)} disabled={myCafes.length === 0}>
          <Camera size={18} /> Post your cup
        </button>
        <span>Share your cup with the regulars at your places.</span>
      </div>

      {inbox.length > 0 && (
        <section className="nod-banner" aria-label="Nods">
          <div className="nod-banner-main">
            <span className="nod-banner-icon"><Hand size={18} /></span>
            <div>
              <p className="nod-banner-title">Someone from {inbox[0].cafeName} nodded at you</p>
              <p className="nod-banner-sub">Nod at the people you’d like to meet. If it’s them, you’ll both find out.</p>
            </div>
            {inbox.length > 1 && (
              <button className="quiet-action" onClick={() => setInboxOpen((open) => !open)} aria-expanded={inboxOpen}>
                {inboxOpen ? 'Hide' : `+${inbox.length - 1} more`}
              </button>
            )}
          </div>
          {inboxOpen && (
            <ul className="nod-list">
              {inbox.slice(1).map((item) => <li key={item.personId}>Someone from {item.cafeName} nodded at you</li>)}
            </ul>
          )}
        </section>
      )}

      {myCafes.length === 0 ? (
        <div className="empty-state">
          <h3>Your feed starts with a cafe</h3>
          <p>Add a place to your list and the regulars there will show up here.</p>
        </div>
      ) : (
        <div className="post-list">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              cafeName={cafeName(post.cafeId)}
              liked={Boolean(likes[post.id])}
              props={props}
              onOpenProfile={(id) => setProfileId(id)}
            />
          ))}
          <div ref={sentinel} className="feed-sentinel" role="status" aria-label="Loading more posts">
            <span /><span /><span />
          </div>
        </div>
      )}

      {composing && (
        <ComposeModal
          cafes={myCafes}
          onClose={() => setComposing(false)}
          onSubmit={(draft) => { onPost(draft); setComposing(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        />
      )}

      {profilePerson && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setProfileId(null); }}>
          <section className="profile-modal" role="dialog" aria-modal="true" aria-label={`${profilePerson.name}’s profile`}>
            <button className="close-button profile-modal-close" onClick={() => setProfileId(null)} aria-label="Close profile"><X size={19} /></button>
            <ProfileCard
              name={profilePerson.name}
              initials={profilePerson.initials}
              color={profilePerson.color}
              coffee={profilePerson.coffee}
              placeLine={placeLineFor(profilePerson, myCafes, myCount)}
            >
              <TogetherLine person={profilePerson} myCafes={myCafes} myCount={myCount} />
              <div className="profile-modal-actions">
                <NodButton state={nodState(profilePerson.id)} name={profilePerson.name} onNod={() => onNod(profilePerson.id)} onOpenNotes={() => { setProfileId(null); onOpenNotes(profilePerson.id); }} />
              </div>
            </ProfileCard>
          </section>
        </div>
      )}
    </div>
  );
}

function placeLineFor(person: Person, myCafes: Cafe[], myCount: (id: string) => number) {
  const cafe = myCafes.find((c) => (person.visits[c.id] ?? 0) > 0) ?? myCafes[0];
  void myCount;
  const tier = cafe ? tierFor(person.visits[cafe.id] ?? 0) : 'none';
  return cafe ? `${tier === 'none' ? 'Visits' : tierLabel[tier]} at ${cafe.name}` : '';
}

function TogetherLine({ person, myCafes, myCount }: { person: Person; myCafes: Cafe[]; myCount: (id: string) => number }) {
  const line = togetherLine(person, myCount, myCafes);
  return line ? <p className="together-line">{line}</p> : null;
}

function PostCard({ post, cafeName, liked, props, onOpenProfile }: { post: FeedPost; cafeName: string; liked: boolean; props: Props; onOpenProfile: (id: string) => void }) {
  const { myCafes, myCount, nodState, onLike, onNod, onOpenNotes, profileName, profilePhoto } = props;
  const [burst, setBurst] = useState(false);
  const [broken, setBroken] = useState(false);
  const person = post.mine ? null : people.find((p) => p.id === post.authorId);
  const name = post.mine ? (profileName.trim() || 'You') : person?.name ?? '';
  const tier = post.mine ? tierFor(myCount(post.cafeId)) : person ? tierFor(person.visits[post.cafeId] ?? 0) : 'none';
  const likes = post.baseLikes + (liked ? 1 : 0);

  function doubleLike() {
    if (!liked) onLike(post.id, true);
    setBurst(true);
    window.setTimeout(() => setBurst(false), 700);
  }

  return (
    <article className="post-card">
      <header className="post-head">
        <button className="post-author" onClick={() => person && onOpenProfile(person.id)} disabled={!person} aria-label={person ? `Open ${name}’s profile` : undefined}>
          <span className={`avatar avatar-${person?.color ?? 'sand'}`}>
            {post.mine && profilePhoto ? <img src={profilePhoto} alt="" /> : (person?.initials ?? (name[0] ?? 'Y').toUpperCase())}
          </span>
          <span className="post-who">
            <strong>{name}</strong>
            <span>{cafeName}{tier !== 'none' && <> <span className={`tier-badge ${tier}`}>{tierLabel[tier]}</span></>}</span>
          </span>
        </button>
        <span className="post-when">{post.when}</span>
      </header>

      <div className="post-photo" onDoubleClick={doubleLike}>
        {broken ? <div className="post-photo-fallback" /> : <img src={post.photo} alt={`Cup at ${cafeName}`} loading="lazy" draggable={false} onError={() => setBroken(true)} />}
        <span className="post-photo-tag">The cup</span>
        <Heartburst show={burst} />
      </div>

      <div className="post-body">
        <div className="post-actions">
          <button className={liked ? 'like-button liked' : 'like-button'} onClick={() => onLike(post.id)} aria-pressed={liked} aria-label={liked ? 'Unlike' : 'Like'}>
            <Heart size={22} fill={liked ? 'currentColor' : 'none'} />
            <span>{likes}</span>
          </button>
          {person && <NodButton state={nodState(person.id)} name={person.name} onNod={() => onNod(person.id)} onOpenNotes={() => onOpenNotes(person.id)} />}
        </div>
        <p className="post-caption"><strong>{name}</strong> {post.caption}</p>
        {person && <TogetherLine person={person} myCafes={myCafes} myCount={myCount} />}
      </div>
    </article>
  );
}

function ComposeModal({ cafes, onClose, onSubmit }: { cafes: Cafe[]; onClose: () => void; onSubmit: (draft: Omit<MyPost, 'id'>) => void }) {
  const [cafeId, setCafeId] = useState(cafes[0]?.id ?? '');
  const [photo, setPhoto] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');

  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please choose an image file.'); return; }
    try { setPhoto(await readPhoto(file, 800)); setError(''); } catch { setError('That image could not be opened. Try another one.'); }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form className="compose-modal" role="dialog" aria-modal="true" aria-labelledby="compose-title" onSubmit={(event) => { event.preventDefault(); if (photo && cafeId) onSubmit({ cafeId, photo, caption: caption.trim() }); }}>
        <div className="chat-header">
          <div><h2 id="compose-title">Post your cup</h2><p>It shows up in the feed for the regulars at that cafe.</p></div>
          <button type="button" className="close-button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        <div className="compose-body">
          <label className="compose-photo">
            <input type="file" accept="image/*" onChange={pick} aria-label="Add a photo" />
            {photo ? <img src={photo} alt="Your cup, preview" /> : <span><Plus size={22} aria-hidden="true" />Add a photo</span>}
          </label>
          {error && <p className="field-error" role="alert">{error}</p>}
          <label className="field-label" htmlFor="post-cafe">Cafe</label>
          <select id="post-cafe" className="text-field" value={cafeId} onChange={(event) => setCafeId(event.target.value)}>
            {cafes.map((cafe) => <option key={cafe.id} value={cafe.id}>{cafe.name}</option>)}
          </select>
          <label className="field-label" htmlFor="post-caption">Caption</label>
          <input id="post-caption" className="text-field" value={caption} onChange={(event) => setCaption(event.target.value.slice(0, maxCaption))} placeholder="One line about your cup" maxLength={maxCaption} />
          <span className="field-count">{caption.length}/{maxCaption}</span>
          <button className="button-dark compose-submit" type="submit" disabled={!photo || !cafeId}>Post</button>
        </div>
      </form>
    </div>
  );
}
