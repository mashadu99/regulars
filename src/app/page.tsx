'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { enteredKey } from '@/lib/regulars/entry';
import { ArrowLeft, ArrowUpRight, Camera, Check, Coffee, Compass, MessageCircle, Plus, Search, Send, X } from 'lucide-react';
import {
  demoReviews,
  people,
  starterCafes,
  tierFor,
  tierLabel,
  visitGoal,
  type Cafe,
  type ChatMessage,
  type Person,
  type Profile,
  type Review,
  type SwipeChoice,
  type Tier,
} from '@/lib/regulars/demo-data';
import { CafeReviews, reviewSummary } from '@/components/regulars/CafeReviews';
import { MeetDeck, type Suggestion } from '@/components/regulars/MeetDeck';
import { Feed, type NodInboxItem } from '@/components/regulars/Feed';
import { nodsBackLater, togetherLine, type MyPost } from '@/components/regulars/feed-data';
import { ProfileEditor } from '@/components/regulars/ProfileEditor';

type View = 'feed' | 'places' | 'discover' | 'cafe' | 'meet' | 'profile';

type DemoData = {
  cafes: Cafe[];
  favorites: string[];
  visits: Record<string, string[]>;
  myReviews: Record<string, Review>;
  swipes: Record<string, SwipeChoice>;
  chats: Record<string, ChatMessage[]>;
  profile: Profile;
  myPosts: MyPost[];
  likes: Record<string, true>;
  lateYes: string[];
};

const storageKey = 'the-regulars-demo-v5';
const legacyStorageKey = 'the-regulars-demo-v4';

const emptyProfile: Profile = { name: '', photos: [], coffee: '', instagram: '', showOnWall: true };

function makeThisMonthDates(days: number[]) {
  const now = new Date();
  return days.map((day) => new Date(now.getFullYear(), now.getMonth(), Math.min(day, 28), 12).toISOString());
}

function getDemoData(): DemoData {
  return {
    cafes: starterCafes,
    favorites: ['harabi', 'nachmani'],
    visits: {
      harabi: makeThisMonthDates([3, 8]),
      nachmani: makeThisMonthDates([2, 5, 9, 14, 18]),
    },
    myReviews: {},
    swipes: {},
    chats: {},
    profile: emptyProfile,
    myPosts: [],
    likes: {},
    lateYes: [],
  };
}

function monthVisits(visits: string[] = []) {
  const now = new Date();
  return visits.filter((visit) => {
    const date = new Date(visit);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;
}

function TierBadge({ tier }: { tier: Tier }) {
  if (tier === 'none') return null;
  return <span className={`tier-badge ${tier}`}>{tierLabel[tier]}</span>;
}

/** True if this browser already signed in or chose the demo. */
async function hasEntered() {
  try {
    if (window.localStorage.getItem(enteredKey)) return true;
  } catch {
    return true; // Storage off: don't trap the person on the sign-up screen.
  }
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return false;
  const { data } = await supabase.auth.getSession();
  if (!data.session) return false;
  try { window.localStorage.setItem(enteredKey, 'account'); } catch { /* ignore */ }
  return true;
}

export default function Home() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [cafes, setCafes] = useState<Cafe[]>(starterCafes);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [visits, setVisits] = useState<Record<string, string[]>>({});
  const [myReviews, setMyReviews] = useState<Record<string, Review>>({});
  const [swipes, setSwipes] = useState<Record<string, SwipeChoice>>({});
  const [chats, setChats] = useState<Record<string, ChatMessage[]>>({});
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [ready, setReady] = useState(false);
  const [myPosts, setMyPosts] = useState<MyPost[]>([]);
  const [likes, setLikes] = useState<Record<string, true>>({});
  const [lateYes, setLateYes] = useState<string[]>([]);
  const [view, setView] = useState<View>('feed');
  const [selectedCafeId, setSelectedCafeId] = useState('');
  const [query, setQuery] = useState('');
  const [newCafe, setNewCafe] = useState('');
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [newMatch, setNewMatch] = useState<string | null>(null);
  const [chatText, setChatText] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    hasEntered().then((entered) => {
      if (cancelled) return;
      if (entered) setAllowed(true);
      else router.replace('/welcome');
    });
    return () => { cancelled = true; };
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let data = getDemoData();
      try {
        const saved = window.localStorage.getItem(storageKey) ?? window.localStorage.getItem(legacyStorageKey);
        if (saved) data = { ...data, ...JSON.parse(saved) };
      } catch {
        // Fall back to the demo data.
      }
      setCafes(data.cafes);
      setFavorites(data.favorites);
      setVisits(data.visits);
      setMyReviews(data.myReviews);
      setSwipes(data.swipes);
      setChats(data.chats);
      setProfile({ ...emptyProfile, ...data.profile });
      setMyPosts(data.myPosts ?? []);
      setLikes(data.likes ?? {});
      setLateYes(data.lateYes ?? []);
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ cafes, favorites, visits, myReviews, swipes, chats, profile, myPosts, likes, lateYes }));
    } catch {
      // Usually too many large photos. Tell the person instead of failing silently.
      window.setTimeout(() => setNotice('Browser storage is full or off, so changes won’t be kept after a refresh.'), 0);
    }
  }, [cafes, favorites, visits, myReviews, swipes, chats, profile, myPosts, likes, lateYes, ready]);

  const favoriteCafes = useMemo(() => cafes.filter((cafe) => favorites.includes(cafe.id)), [cafes, favorites]);
  const discoverCafes = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return cafes.filter(
      (cafe) => !favorites.includes(cafe.id) && `${cafe.name} ${cafe.neighborhood}`.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [cafes, favorites, query]);

  useEffect(() => {
    if (!ready) return;
    const pending = people.filter((p) => swipes[p.id] === 'yes' && nodsBackLater.has(p.id) && !p.saidYes && !lateYes.includes(p.id));
    const timers = pending.map((p) => window.setTimeout(() => {
      setLateYes((current) => (current.includes(p.id) ? current : [...current, p.id]));
      setNewMatch(p.id);
    }, 5000));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [swipes, lateYes, ready]);

  const myCount = (cafeId: string) => monthVisits(visits[cafeId]);
  const reviewsFor = (cafeId: string) => [
    ...(myReviews[cafeId] ? [myReviews[cafeId]] : []),
    ...demoReviews.filter((review) => review.cafeId === cafeId),
  ];

  /** The first of my cafes where both of us stamped a visit this month. */
  function sharedCafe(person: Person) {
    return favoriteCafes.find((cafe) => myCount(cafe.id) > 0 && (person.visits[cafe.id] ?? 0) > 0);
  }

  const suggestions: Suggestion[] = profile.showOnWall
    ? people.flatMap((person) => {
        if (swipes[person.id]) return [];
        const cafe = sharedCafe(person);
        return cafe ? [{ person, cafeName: cafe.name, tier: tierFor(person.visits[cafe.id] ?? 0), together: togetherLine(person, myCount, favoriteCafes) }] : [];
      })
    : [];
  const saidYesBack = (person: Person) => person.saidYes || lateYes.includes(person.id);
  const connections = people.filter((person) => swipes[person.id] === 'yes' && saidYesBack(person));
  const waitingOn = people.filter((person) => swipes[person.id] === 'yes' && !saidYesBack(person));
  /** Anonymous: only the cafe is shown, never who. */
  const nodInbox: NodInboxItem[] = people.flatMap((person) => {
    if (!saidYesBack(person) || swipes[person.id]) return [];
    const cafe = favoriteCafes.find((c) => (person.visits[c.id] ?? 0) > 0);
    return cafe ? [{ personId: person.id, cafeName: cafe.name }] : [];
  });
  const nodState = (personId: string): 'open' | 'nodded' | 'connected' => (isConnected(personId) ? 'connected' : swipes[personId] === 'yes' ? 'nodded' : 'open');
  const isConnected = (personId: string) => connections.some((person) => person.id === personId);

  const selectedCafe = cafes.find((cafe) => cafe.id === selectedCafeId);
  const visitsThisMonth = favoriteCafes.reduce((total, cafe) => total + myCount(cafe.id), 0);
  const regularCount = favoriteCafes.filter((cafe) => myCount(cafe.id) >= visitGoal).length;
  const myBestCafe = [...favoriteCafes].sort((a, b) => myCount(b.id) - myCount(a.id))[0];
  const myPlaceLine = myBestCafe && myCount(myBestCafe.id) > 0
    ? `${tierLabel[tierFor(myCount(myBestCafe.id)) as 'regular' | 'trying']} at ${myBestCafe.name}`
    : 'Stamp a visit to show where you go';

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2800);
  }

  function go(next: View) {
    setView(next);
    window.scrollTo({ top: 0 });
  }

  function openCafe(cafeId: string) {
    setSelectedCafeId(cafeId);
    go('cafe');
  }

  function addFavorite(cafeId: string) {
    setFavorites((current) => [...current, cafeId]);
    showNotice('Added to your places');
  }

  function addCustomCafe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newCafe.trim();
    if (!name) return;
    const existing = cafes.find((cafe) => cafe.name.toLocaleLowerCase() === name.toLocaleLowerCase());
    if (existing) {
      if (!favorites.includes(existing.id)) addFavorite(existing.id);
      setNewCafe('');
      return;
    }
    const id = `custom-${Date.now()}`;
    setCafes((current) => [...current, { id, name, neighborhood: 'Tel Aviv', note: 'Added by you', photo: starterCafes[0].photo }]);
    setFavorites((current) => [...current, id]);
    setNewCafe('');
    go('places');
    showNotice('Your new spot is saved');
  }

  function recordVisit(cafeId: string) {
    const next = myCount(cafeId) + 1;
    setVisits((current) => ({ ...current, [cafeId]: [...(current[cafeId] ?? []), new Date().toISOString()] }));
    if (next === 1) showNotice('First stamp. You’re trying it out.');
    else if (next === visitGoal) showNotice('You’re a regular here now.');
    else showNotice('Visit stamped.');
  }

  function saveReview(cafeId: string, draft: Omit<Review, 'id' | 'cafeId' | 'author'>) {
    setMyReviews((current) => ({
      ...current,
      [cafeId]: { ...draft, id: `mine-${cafeId}`, cafeId, author: profile.name.trim() || 'You' },
    }));
    showNotice('Thanks. Your review helps others pick a spot.');
  }

  function choose(personId: string, choice: SwipeChoice, asNod = false) {
    const person = people.find((p) => p.id === personId);
    setSwipes((current) => ({ ...current, [personId]: choice }));
    if (!person || choice === 'no') return;
    if (saidYesBack(person)) setNewMatch(personId);
    else if (asNod) showNotice('Nodded. Nothing happens unless they nod at you too.');
    else showNotice(`Saved. If ${person.name} says yes too, you can write to each other.`);
  }

  function toggleLike(postId: string, on?: boolean) {
    setLikes((current) => {
      const next = { ...current };
      if (on === false || (on === undefined && next[postId])) delete next[postId];
      else next[postId] = true;
      return next;
    });
  }

  function addPost(draft: Omit<MyPost, 'id'>) {
    setMyPosts((current) => [{ ...draft, id: `mine-${Date.now()}` }, ...current]);
    showNotice('Posted to your cafe’s feed');
  }

  function resetDemo() {
    const data = getDemoData();
    setCafes(data.cafes);
    setFavorites(data.favorites);
    setVisits(data.visits);
    setMyReviews(data.myReviews);
    setSwipes(data.swipes);
    setChats(data.chats);
    setProfile(data.profile);
    setMyPosts([]);
    setLikes({});
    setLateYes([]);
    go('feed');
    showNotice('Demo reset');
  }

  function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = chatText.trim();
    if (!text || !activeChat) return;
    setChats((current) => ({ ...current, [activeChat]: [...(current[activeChat] ?? []), { id: Date.now(), text, mine: true }] }));
    setChatText('');
  }

  const activeChatPerson = people.find((person) => person.id === activeChat);
  const activeMessages = activeChat ? chats[activeChat] ?? [] : [];
  const matchPerson = people.find((person) => person.id === newMatch);

  const heading: Record<View, { title: string; copy: string }> = {
    feed: { title: 'Today at your cafes.', copy: 'Cups and corners from the regulars at your places.' },
    places: { title: 'Your corner. Your people.', copy: 'No plans to make. Just the places you love and familiar faces when you feel like it.' },
    discover: { title: 'Find your next cafe.', copy: 'See what others think of the coffee, the food and the noise before you go.' },
    cafe: { title: selectedCafe?.name ?? 'Cafe', copy: selectedCafe ? `${selectedCafe.neighborhood} · ${selectedCafe.note}` : '' },
    meet: { title: 'Meet the regulars.', copy: 'People from your cafes. Say yes, and if they say yes too, you can write to each other.' },
    profile: { title: 'Your profile', copy: 'Up to three photos and one line about your coffee.' },
  };

  function navClass(target: View) {
    return view === target ? 'nav-link active' : 'nav-link';
  }

  function renderPeopleAtCafe(cafe: Cafe) {
    const count = myCount(cafe.id);
    if (count === 0) {
      return <p className="no-results">Stamp a visit here to see who else comes.</p>;
    }
    const here = people.filter((person) => (person.visits[cafe.id] ?? 0) > 0);
    const groups = [
      { tier: 'regular' as const, title: `Regulars · ${visitGoal}+ visits`, list: here.filter((p) => tierFor(p.visits[cafe.id]) === 'regular') },
      { tier: 'trying' as const, title: `Trying it out · 1–${visitGoal - 1} visits`, list: here.filter((p) => tierFor(p.visits[cafe.id]) === 'trying') },
    ];
    return (
      <>
        <div className="you-row">
          <div className="avatar avatar-sand">{profile.photos[0] ? <img src={profile.photos[0]} alt="" /> : (profile.name.trim()[0] ?? 'Y').toUpperCase()}</div>
          <div className="regular-info">
            <h3>You <TierBadge tier={tierFor(count)} /></h3>
            <p>{profile.showOnWall ? `People here can see you · ${count} ${count === 1 ? 'visit' : 'visits'} this month` : 'Hidden. People here can’t see you.'}</p>
          </div>
          <label className="visibility-toggle">
            <input type="checkbox" checked={profile.showOnWall} onChange={(event) => setProfile((current) => ({ ...current, showOnWall: event.target.checked }))} />
            <span>Show me here</span>
          </label>
        </div>
        {here.length === 0 && <p className="no-results">No one else has stamped this cafe yet this month.</p>}
        {groups.map((group) => group.list.length > 0 && (
          <section className="people-group" key={group.tier}>
            <h3 className="people-group-title">{group.title} <span className="group-count">{group.list.length}</span></h3>
            <div className="regular-list">
              {group.list.map((person) => {
                const visitsHere = person.visits[cafe.id] ?? 0;
                return (
                  <article className="regular-row" key={person.id}>
                    <div className={`avatar avatar-${person.color}`}>{person.initials}</div>
                    <div className="regular-info">
                      <h3>{person.name} <TierBadge tier={tierFor(visitsHere)} /></h3>
                      <p>{person.coffee}</p>
                    </div>
                    <div className="regular-actions">
                      {isConnected(person.id)
                        ? <button className="chat-button" onClick={() => setActiveChat(person.id)}><MessageCircle size={15} /><span>Notes</span></button>
                        : <span className="request-status">{swipes[person.id] === 'yes' ? 'Waiting on them' : ''}</span>}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
        <p className="wall-footnote">To connect, use Meet. You can only write to someone once you both said yes.</p>
      </>
    );
  }

  if (!allowed) return <main className="app-shell" aria-busy="true" />;

  return (
    <main className="app-shell" dir="ltr">
      <header className="topbar">
        <a className="brand" href="#home" onClick={() => go('feed')} aria-label="Regulars home">
          <span className="brand-mark"><Coffee size={19} strokeWidth={2.2} /></span>
          <span>regulars</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={navClass('feed')} onClick={() => go('feed')}>
            Feed {nodInbox.length > 0 && <span className="nav-count" aria-label={`${nodInbox.length} nods`}>{nodInbox.length}</span>}
          </button>
          <button className={navClass('places')} onClick={() => go('places')}>My places</button>
          <button className={navClass('discover')} onClick={() => go('discover')}>Discover</button>
          <button className={navClass('meet')} onClick={() => go('meet')} aria-label={suggestions.length > 0 ? `Meet, ${suggestions.length} new people` : 'Meet'}>
            Meet {suggestions.length > 0 && <span className="nav-count">{suggestions.length}</span>}
          </button>
          <button className={navClass('profile')} onClick={() => go('profile')}>Profile</button>
        </nav>
        <div className="topbar-end">
          <span className="online-label"><span /> Local demo</span>
          <a className="sign-in-link" href="/login">Sign in</a>
          <button className="profile-chip" onClick={() => go('profile')} aria-label="My profile">
            {profile.photos[0] ? <img src={profile.photos[0]} alt="" /> : (profile.name.trim()[0] ?? 'Y').toUpperCase()}
          </button>
        </div>
      </header>

      <div className="page-wrap" id="home">
        <div className="welcome-row">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" /> TEL AVIV · YOUR OWN RHYTHM</p>
            <h1>{heading[view].title}</h1>
            <p className="welcome-copy">{heading[view].copy}</p>
          </div>
        </div>

        <div className="content-grid">
          <section className="primary-column" aria-live="polite">
            {view === 'feed' && (
              <Feed
                myCafes={favoriteCafes}
                allCafes={cafes}
                myPosts={myPosts}
                likes={likes}
                inbox={nodInbox}
                profileName={profile.name}
                profilePhoto={profile.photos[0]}
                myCount={myCount}
                nodState={nodState}
                onLike={toggleLike}
                onNod={(id) => choose(id, 'yes', true)}
                onOpenNotes={(id) => setActiveChat(id)}
                onPost={addPost}
              />
            )}

            {view === 'places' && (
              <>
                <div className="section-heading">
                  <div>
                    <h2>Your places</h2>
                    <p>{ready ? `${favoriteCafes.length} spots you picked` : 'Loading your places…'}</p>
                  </div>
                  <button className="text-action" onClick={() => go('discover')}><Plus size={16} /> Add a place</button>
                </div>
                {!ready ? <div className="loading-line" /> : favoriteCafes.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon"><Coffee size={23} /></div>
                    <h3>Your list is a blank canvas</h3>
                    <p>Add a cafe you love. There is no limit to how many places you can keep.</p>
                    <button className="button-dark" onClick={() => go('discover')}><Compass size={16} /> Find a place</button>
                  </div>
                ) : (
                  <div className="cafe-list">
                    {favoriteCafes.map((cafe, index) => {
                      const count = myCount(cafe.id);
                      const tier = tierFor(count);
                      return (
                        <article className={tier === 'regular' ? 'cafe-row is-regular' : 'cafe-row'} key={cafe.id} style={{ animationDelay: `${index * 70}ms` }}>
                          <div className="cafe-photo" style={{ backgroundImage: `url("${cafe.photo}")` }} aria-hidden="true" />
                          <div className="cafe-info">
                            <div className="cafe-title-line">
                              <h3>{cafe.name}</h3>
                              <TierBadge tier={tier} />
                            </div>
                            <p className="cafe-location">{cafe.neighborhood} <span>·</span> {reviewSummary(reviewsFor(cafe.id))}</p>
                            <div className="visit-track" aria-label={`${count} of ${visitGoal} visits this month`}>
                              {Array.from({ length: visitGoal }).map((_, step) => (
                                <span key={step} className={step < count ? 'stamp filled' : 'stamp'}>
                                  {step < count && <Check size={15} strokeWidth={2.6} aria-hidden="true" />}
                                </span>
                              ))}
                              <span className="visit-caption">
                                {tier === 'regular' ? 'Regular this month' : tier === 'trying' ? `${visitGoal - count} more to regular` : 'No stamps yet this month'}
                              </span>
                            </div>
                          </div>
                          <div className="cafe-actions">
                            <button className="visit-button" onClick={() => recordVisit(cafe.id)} aria-label={`Stamp a visit to ${cafe.name}`}>
                              <Check size={16} /> <span>Stamp it</span>
                            </button>
                            <button className="wall-link" onClick={() => openCafe(cafe.id)}>Reviews and people <ArrowUpRight size={14} /></button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {view === 'discover' && (
              <>
                <div className="section-heading">
                  <div><h2>Cafes nearby</h2><p>Add as many places as you like. No location tracking, ever.</p></div>
                  <button className="quiet-action" onClick={() => go('places')}>Back to my places</button>
                </div>
                <form className="add-place-form" onSubmit={addCustomCafe}>
                  <label htmlFor="new-cafe">Add a cafe of your own</label>
                  <div className="input-action-row">
                    <input id="new-cafe" value={newCafe} onChange={(event) => setNewCafe(event.target.value)} placeholder="The little cafe near work" maxLength={70} />
                    <button className="button-dark" type="submit"><Plus size={16} /> Add cafe</button>
                  </div>
                </form>
                <div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search cafes or neighborhoods" aria-label="Search cafes" /></div>
                <div className="discover-list">
                  {discoverCafes.map((cafe) => (
                    <article className="discover-row" key={cafe.id}>
                      <div className="mini-photo" style={{ backgroundImage: `url("${cafe.photo}")` }} aria-hidden="true" />
                      <div className="discover-info">
                        <h3><button className="link-button" onClick={() => openCafe(cafe.id)}>{cafe.name}</button></h3>
                        <p>{cafe.neighborhood} · {reviewSummary(reviewsFor(cafe.id))}</p>
                      </div>
                      <button className="add-icon-button" onClick={() => addFavorite(cafe.id)} aria-label={`Add ${cafe.name} to my places`} title="Add to my places"><Plus size={18} /></button>
                    </article>
                  ))}
                  {discoverCafes.length === 0 && <p className="no-results">No cafes found. You can add this one above.</p>}
                </div>
              </>
            )}

            {view === 'cafe' && (
              !selectedCafe ? (
                <p className="no-results">Pick a cafe from your places or from Discover.</p>
              ) : (
                <>
                  <div className="section-heading">
                    <button className="quiet-action" onClick={() => go(favorites.includes(selectedCafe.id) ? 'places' : 'discover')}><ArrowLeft size={15} /> Back</button>
                    {favorites.includes(selectedCafe.id)
                      ? <button className="visit-button" onClick={() => recordVisit(selectedCafe.id)}><Check size={16} /> Stamp it</button>
                      : <button className="button-dark" onClick={() => addFavorite(selectedCafe.id)}><Plus size={16} /> Add to my places</button>}
                  </div>
                  <h2 className="block-title">Reviews</h2>
                  <CafeReviews
                    key={selectedCafe.id}
                    cafeId={selectedCafe.id}
                    reviews={reviewsFor(selectedCafe.id)}
                    myReview={myReviews[selectedCafe.id]}
                    onSave={(draft) => saveReview(selectedCafe.id, draft)}
                  />
                  <h2 className="block-title">People here this month</h2>
                  {favorites.includes(selectedCafe.id)
                    ? renderPeopleAtCafe(selectedCafe)
                    : <p className="no-results">Add this cafe to your places and stamp a visit to see who comes here.</p>}
                </>
              )
            )}

            {view === 'meet' && (
              <>
                {!profile.showOnWall ? (
                  <div className="empty-state">
                    <h3>You’re hidden right now</h3>
                    <p>Turn on “Show me to people at my cafes” in your profile to meet people.</p>
                    <button className="button-dark" onClick={() => go('profile')}>Open my profile</button>
                  </div>
                ) : (
                  <MeetDeck suggestions={suggestions} onChoose={choose} />
                )}

                <section className="friends-block" aria-label="Your people">
                  <h3 className="people-group-title">Your people <span className="group-count">{connections.length}</span></h3>
                  {connections.length === 0 && <p className="no-results">When you and someone both say yes, they show up here.</p>}
                  <div className="regular-list">
                    {connections.map((person) => (
                      <article className="regular-row" key={person.id}>
                        <div className={`avatar avatar-${person.color}`}>{person.initials}</div>
                        <div className="regular-info"><h3>{person.name}</h3><p>{(chats[person.id] ?? []).length > 0 ? `${(chats[person.id] ?? []).length} notes` : 'No notes yet'}</p></div>
                        <div className="regular-actions">
                          <a className="instagram-link" href={`https://www.instagram.com/${person.instagram}/`} target="_blank" rel="noreferrer" aria-label={`${person.name} on Instagram (demo profile)`} title={`@${person.instagram}`}><Camera size={17} /></a>
                          <button className="chat-button" onClick={() => setActiveChat(person.id)}><MessageCircle size={15} /><span>Leave a note</span></button>
                        </div>
                      </article>
                    ))}
                  </div>
                  {waitingOn.length > 0 && <p className="wall-footnote">You said yes to {waitingOn.map((p) => p.name).join(', ')}. If they say yes too, they move up here.</p>}
                </section>
              </>
            )}

            {view === 'profile' && (
              <ProfileEditor profile={profile} onChange={setProfile} placeLine={myPlaceLine} />
            )}
          </section>

          <aside className="side-column">
            <section className="month-panel">
              <div className="panel-topline"><span>YOUR MONTH</span></div>
              <div className="month-total">{visitsThisMonth}<span>visits</span></div>
              <div className="month-rule" />
              <div className="month-stat"><span>Regular at</span><strong>{regularCount}</strong></div>
              <div className="month-stat"><span>New hellos</span><strong>{connections.length}</strong></div>
            </section>

            <section className="how-panel">
              <div className="how-title"><h2>How it works</h2></div>
              <ol className="steps-list">
                <li><span>01</span><p>Pick cafes you love</p></li>
                <li><span>02</span><p>Stamp a visit when you arrive. 1–{visitGoal - 1} visits: trying it out. {visitGoal}: regular</p></li>
                <li><span>03</span><p>Rate the coffee, food, work and noise</p></li>
                <li><span>04</span><p>Say yes to people from your cafes. If they say yes too, you can leave notes</p></li>
              </ol>
              <p className="no-pressure">Always your call.</p>
            </section>

            <button className="reset-button" onClick={resetDemo}>Reset demo data</button>
            <p className="local-note">Saved only in this browser.</p>
          </aside>
        </div>
      </div>

      <footer className="site-footer"><span>REGULARS <span className="footer-separator">/</span> TEL AVIV</span><span>No GPS. No pressure.</span></footer>

      {notice && <div className="toast" role="status"><Check size={15} />{notice}</div>}

      {matchPerson && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setNewMatch(null); }}>
          <section className="match-modal" role="dialog" aria-modal="true" aria-labelledby="match-title">
            <div className="match-avatars" aria-hidden="true">
              <div className="avatar avatar-sand">{profile.photos[0] ? <img src={profile.photos[0]} alt="" /> : (profile.name.trim()[0] ?? 'Y').toUpperCase()}</div>
              <div className={`avatar avatar-${matchPerson.color}`}>{matchPerson.initials}</div>
            </div>
            <h2 id="match-title">You and {matchPerson.name} both said yes</h2>
            <p>Now you can leave each other notes.</p>
            <div className="match-actions">
              <button className="quiet-action" onClick={() => setNewMatch(null)}>Later</button>
              <button className="button-dark" onClick={() => { setNewMatch(null); setActiveChat(matchPerson.id); }}><MessageCircle size={16} /> Leave a note</button>
            </div>
          </section>
        </div>
      )}

      {activeChatPerson && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveChat(null); }}>
          <section className="chat-modal" role="dialog" aria-modal="true" aria-labelledby="chat-title">
            <div className="chat-header">
              <div className={`avatar avatar-${activeChatPerson.color}`}>{activeChatPerson.initials}</div>
              <div><h2 id="chat-title">Notes with {activeChatPerson.name}</h2><p>@{activeChatPerson.instagram}</p></div>
              <button className="close-button" onClick={() => setActiveChat(null)} aria-label="Close notes"><X size={19} /></button>
            </div>
            <div className="chat-messages">
              {activeMessages.length === 0 && <p className="chat-empty">Leave a first note. Something small is enough.</p>}
              {activeMessages.map((message) => <p className={message.mine ? 'message mine' : 'message'} key={message.id}>{message.text}</p>)}
            </div>
            <form className="chat-form" onSubmit={sendMessage}>
              <input value={chatText} onChange={(event) => setChatText(event.target.value)} placeholder="Write a note…" aria-label="New note" />
              <button type="submit" aria-label="Send note"><Send size={17} /></button>
            </form>
            <p className="chat-demo-note">Demo notes are not sent to anyone.</p>
          </section>
        </div>
      )}
    </main>
  );
}
