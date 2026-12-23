'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { enteredKey } from '@/lib/regulars/entry';
import { ArrowUpRight, Check, Coffee, Compass, Newspaper, Plus, Search, Send, UserRound, Users, X } from 'lucide-react';
import {
  demoReviews,
  localDay,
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
  type TonightUp,
} from '@/lib/regulars/demo-data';
import { CafeReviews, reviewSummary } from '@/components/regulars/CafeReviews';
import { MeetScreen, neighborhoodScope } from '@/components/regulars/MeetScreen';
import { CafeCommunity } from '@/components/regulars/CafeCommunity';
import { PeopleView } from '@/components/regulars/PeopleView';
import { FirstRun } from '@/components/regulars/FirstRun';
import { MutualNod } from '@/components/regulars/MutualNod';
import { PersonFace, myInitial } from '@/components/regulars/Face';
import { Feed, type NodInboxItem } from '@/components/regulars/Feed';
import { nodsBackLater, type MyPost } from '@/components/regulars/feed-data';
import { ProfileEditor } from '@/components/regulars/ProfileEditor';
import type { NodState } from '@/components/regulars/PersonModal';

type View = 'meet' | 'people' | 'feed' | 'places' | 'discover' | 'cafe' | 'profile';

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
  tonight: TonightUp | null;
};

const storageKey = 'the-regulars-demo-v6';
const legacyStorageKeys = ['the-regulars-demo-v5', 'the-regulars-demo-v4'];

const emptyProfile: Profile = { name: '', photos: [], coffee: '', instagram: '', showOnWall: true, neighborhood: '' };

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
    tonight: null,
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
  const [tonight, setTonight] = useState<TonightUp | null>(null);
  const [today, setToday] = useState('');
  /** Cafes preticked on first run: only what a returning person had already saved. */
  const [savedFavorites, setSavedFavorites] = useState<string[]>([]);
  const [view, setView] = useState<View>('meet');
  /** Meet's selected chip. Lives here so it survives a visit to a cafe. */
  const [meetScope, setMeetScope] = useState(neighborhoodScope);
  const [cafeBack, setCafeBack] = useState<View>('places');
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
        const saved = [storageKey, ...legacyStorageKeys].map((key) => window.localStorage.getItem(key)).find(Boolean);
        if (saved) {
          data = { ...data, ...JSON.parse(saved) };
          setSavedFavorites(data.favorites);
        }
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
      setTonight(data.tonight ?? null);
      setToday(localDay());
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // "Tonight" ends at local midnight, also in a tab left open.
  useEffect(() => {
    const check = () => setToday(localDay());
    const timer = window.setInterval(check, 30_000);
    document.addEventListener('visibilitychange', check);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', check); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ cafes, favorites, visits, myReviews, swipes, chats, profile, myPosts, likes, lateYes, tonight }));
    } catch {
      // Usually too many large photos. Tell the person instead of failing silently.
      window.setTimeout(() => setNotice('Browser storage is full or off, so changes won’t be kept after a refresh.'), 0);
    }
  }, [cafes, favorites, visits, myReviews, swipes, chats, profile, myPosts, likes, lateYes, tonight, ready]);

  const favoriteCafes = useMemo(() => cafes.filter((cafe) => favorites.includes(cafe.id)), [cafes, favorites]);
  const discoverCafes = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return cafes.filter(
      (cafe) => !favorites.includes(cafe.id) && `${cafe.name} ${cafe.neighborhood}`.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [cafes, favorites, query]);

  // Each pending nod has its own timer, so further swipes don't restart it.
  const nodTimers = useRef(new Map<string, number>());
  useEffect(() => {
    const timers = nodTimers.current;
    return () => { timers.forEach((t) => window.clearTimeout(t)); timers.clear(); };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const timers = nodTimers.current;
    const pending = new Set(people.filter((p) => swipes[p.id] === 'yes' && nodsBackLater.has(p.id) && !p.saidYes && !lateYes.includes(p.id)).map((p) => p.id));
    timers.forEach((timer, id) => {
      if (!pending.has(id)) { window.clearTimeout(timer); timers.delete(id); }
    });
    pending.forEach((id) => {
      if (timers.has(id)) return;
      timers.set(id, window.setTimeout(() => {
        timers.delete(id);
        setLateYes((current) => (current.includes(id) ? current : [...current, id]));
        setNewMatch(id);
      }, 5000));
    });
  }, [swipes, lateYes, ready]);

  if (!allowed || !ready) return <main className="app-shell" aria-busy="true" />;

  const myCount = (cafeId: string) => monthVisits(visits[cafeId]);
  const reviewsFor = (cafeId: string) => [
    ...(myReviews[cafeId] ? [myReviews[cafeId]] : []),
    ...demoReviews.filter((review) => review.cafeId === cafeId),
  ];
  const tonightUp = tonight && tonight.date === today ? tonight : null;

  const saidYesBack = (person: Person) => person.saidYes || lateYes.includes(person.id);
  const connections = people.filter((person) => swipes[person.id] === 'yes' && saidYesBack(person));
  const waitingOn = people.filter((person) => swipes[person.id] === 'yes' && !saidYesBack(person));
  /** Anonymous: only the cafe is shown, never who. */
  const nodInbox: NodInboxItem[] = people.flatMap((person) => {
    if (!saidYesBack(person) || swipes[person.id]) return [];
    const cafe = favoriteCafes.find((c) => (person.visits[c.id] ?? 0) > 0);
    return cafe ? [{ personId: person.id, cafeName: cafe.name }] : [];
  });
  const nodState = (personId: string): NodState => (isConnected(personId) ? 'connected' : swipes[personId] === 'yes' ? 'nodded' : profile.showOnWall ? 'open' : 'hidden');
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
    if (view !== 'cafe') setCafeBack(view);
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

  function choose(personId: string, choice: SwipeChoice) {
    if (choice === 'yes' && !profile.showOnWall) return;
    const person = people.find((p) => p.id === personId);
    setSwipes((current) => ({ ...current, [personId]: choice }));
    if (!person || choice === 'no') return;
    if (saidYesBack(person)) setNewMatch(personId);
    else showNotice('Nodded. Nothing happens unless they nod at you too.');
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
    setTonight(null);
    setSavedFavorites([]);
    setMeetScope(neighborhoodScope);
    go('meet');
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
  const matchCafe = matchPerson && favoriteCafes.find((cafe) => (matchPerson.visits[cafe.id] ?? 0) > 0);
  const singleColumn = view === 'cafe' || view === 'people';

  const heading: Partial<Record<View, { title: string; copy: string }>> = {
    feed: { title: 'Today at your cafes.', copy: 'Cups and corners from the regulars at your places.' },
    places: { title: 'Your corner. Your people.', copy: 'No plans to make. Just the places you love and familiar faces when you feel like it.' },
    discover: { title: 'Find your next cafe.', copy: 'See what others think of the coffee, the food and the noise before you go.' },
    profile: { title: 'Your profile', copy: 'Up to three photos and one line about your coffee.' },
  };

  const tabs: { view: View; label: string; Icon: typeof Users; count?: number; countLabel?: string }[] = [
    { view: 'meet', label: 'Meet', Icon: Users },
    { view: 'feed', label: 'Feed', Icon: Newspaper, count: nodInbox.length, countLabel: 'nods' },
    { view: 'places', label: 'Places', Icon: Coffee },
    { view: 'discover', label: 'Discover', Icon: Compass },
    { view: 'profile', label: 'Profile', Icon: UserRound },
  ];
  const activeTab: View = view === 'people' ? 'meet' : view === 'cafe' ? (cafeBack === 'people' ? 'meet' : cafeBack) : view;

  if (!profile.neighborhood) {
    return (
      <FirstRun
        cafes={cafes}
        initialCafes={savedFavorites}
        onDone={(neighborhood, cafeIds) => {
          setProfile((current) => ({ ...current, neighborhood }));
          setFavorites(cafeIds);
          go('meet');
        }}
      />
    );
  }

  return (
    <main className={view === 'meet' ? 'app-shell is-meet' : 'app-shell'} dir="ltr">
      <header className="topbar">
        <a className="brand" href="#home" onClick={() => go('meet')} aria-label="Regulars home">
          <span className="brand-mark"><Coffee size={19} strokeWidth={2.2} /></span>
          <span>regulars</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          {tabs.map(({ view: target, label, Icon, count, countLabel }) => (
            <button key={target} className={activeTab === target ? 'nav-link active' : 'nav-link'} aria-current={activeTab === target ? 'page' : undefined} onClick={() => go(target)}>
              <Icon size={21} aria-hidden="true" />
              <span>{label}</span>
              {!!count && <span className="nav-count" aria-label={`${count} ${countLabel}`}>{count}</span>}
            </button>
          ))}
        </nav>
        <div className="topbar-end">
          <span className="online-label"><span /> Local demo</span>
          <a className="sign-in-link" href="/login">Sign in</a>
          <button className="profile-chip" onClick={() => go('profile')} aria-label="My profile">
            {profile.photos[0] ? <img src={profile.photos[0]} alt="" /> : myInitial(profile)}
          </button>
        </div>
      </header>

      {view === 'meet' ? (
        <MeetScreen
          profile={profile}
          myCafes={favoriteCafes}
          allCafes={cafes}
          scope={meetScope}
          onScope={setMeetScope}
          swipes={swipes}
          myCount={myCount}
          peopleCount={connections.length}
          tonightUp={tonightUp}
          onChoose={choose}
          onOpenCafe={openCafe}
          onOpenPeople={() => go('people')}
          onOpenProfile={() => go('profile')}
          onOpenDiscover={() => go('discover')}
          onPutUp={(cafeId, photo) => { setToday(localDay()); setTonight({ cafeId, photo, date: localDay() }); showNotice('You’re up until midnight'); }}
          onTakeDown={() => { setTonight(null); showNotice('Taken down'); }}
        />
      ) : (<>
      <div className="page-wrap" id="home">
        {heading[view] ? (
          <div className="welcome-row">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> TEL AVIV · YOUR OWN RHYTHM</p>
              <h1>{heading[view].title}</h1>
              <p className="welcome-copy">{heading[view].copy}</p>
            </div>
          </div>
        ) : <div className="page-gap" />}

        <div className={singleColumn ? 'content-grid single' : 'content-grid'}>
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
                onNod={(id) => choose(id, 'yes')}
                onOpenNotes={(id) => setActiveChat(id)}
                onPost={addPost}
              />
            )}

            {view === 'places' && (
              <>
                <div className="section-heading">
                  <div>
                    <h2>Your places</h2>
                    <p>{`${favoriteCafes.length} spots you picked`}</p>
                  </div>
                  <button className="text-action" onClick={() => go('discover')}><Plus size={16} /> Add a place</button>
                </div>
                {favoriteCafes.length === 0 ? (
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
                            <button className="wall-link" onClick={() => openCafe(cafe.id)}>Open community <ArrowUpRight size={14} /></button>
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
                <CafeCommunity
                  key={selectedCafe.id}
                  cafe={selectedCafe}
                  isMine={favorites.includes(selectedCafe.id)}
                  profile={profile}
                  count={myCount(selectedCafe.id)}
                  tonightUp={tonightUp}
                  myPosts={myPosts}
                  nodState={nodState}
                  onBack={() => go(cafeBack)}
                  onAdd={() => addFavorite(selectedCafe.id)}
                  onStamp={() => recordVisit(selectedCafe.id)}
                  onNod={(id) => choose(id, 'yes')}
                  onOpenNotes={(id) => setActiveChat(id)}
                >
                  <CafeReviews
                    cafeId={selectedCafe.id}
                    reviews={reviewsFor(selectedCafe.id)}
                    myReview={myReviews[selectedCafe.id]}
                    onSave={(draft) => saveReview(selectedCafe.id, draft)}
                  />
                </CafeCommunity>
              )
            )}

            {view === 'people' && (
              <PeopleView connections={connections} waitingOn={waitingOn} chats={chats} onBack={() => go('meet')} onOpenNotes={setActiveChat} />
            )}

            {view === 'profile' && (
              <ProfileEditor profile={profile} onChange={setProfile} placeLine={myPlaceLine} />
            )}
          </section>

          {!singleColumn && <aside className="side-column">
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
                <li><span>04</span><p>Nod at people from your cafes. If they nod too, you can leave notes</p></li>
              </ol>
              <p className="no-pressure">Always your call.</p>
            </section>

            <button className="reset-button" onClick={resetDemo}>Reset demo data</button>
            <p className="local-note">Saved only in this browser.</p>
          </aside>}
        </div>
      </div>

      <footer className="site-footer"><span>REGULARS <span className="footer-separator">/</span> TEL AVIV</span><span>No GPS. No pressure.</span></footer>
      </>)}

      {notice && <div className="toast" role="status"><Check size={15} />{notice}</div>}

      {matchPerson && (
        <MutualNod
          key={matchPerson.id}
          person={matchPerson}
          profile={profile}
          cafeName={matchCafe?.name}
          onNote={() => { setNewMatch(null); setActiveChat(matchPerson.id); }}
          onLater={() => setNewMatch(null)}
        />
      )}

      {activeChatPerson && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveChat(null); }}>
          <section className="chat-modal" role="dialog" aria-modal="true" aria-labelledby="chat-title">
            <div className="chat-header">
              <PersonFace person={activeChatPerson} className="avatar" />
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
