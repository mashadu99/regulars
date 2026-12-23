'use client';

import { useRef, useState } from 'react';
import { Hand, Users, X } from 'lucide-react';
import {
  membersOf,
  people,
  tierFor,
  tierLabel,
  visitGoal,
  type Cafe,
  type Person,
  type Profile,
  type SwipeChoice,
  type TonightUp,
} from '@/lib/regulars/demo-data';
import { PersonFace } from './Face';
import { Sheet } from './Sheet';
import { readPhoto } from './ProfileEditor';
import { communityCounts } from './community';

const swipeThreshold = 100;
const flyMs = 260;
export const neighborhoodScope = 'neighborhood';

type Props = {
  profile: Profile;
  myCafes: Cafe[];
  allCafes: Cafe[];
  /** Selected chip: the neighborhood or a cafe id. */
  scope: string;
  onScope: (scope: string) => void;
  swipes: Record<string, SwipeChoice>;
  myCount: (cafeId: string) => number;
  peopleCount: number;
  tonightUp: TonightUp | null;
  onChoose: (personId: string, choice: SwipeChoice) => void;
  onOpenCafe: (cafeId: string) => void;
  onOpenPeople: () => void;
  onOpenProfile: () => void;
  onOpenDiscover: () => void;
  onPutUp: (cafeId: string, photo: string) => void;
  onTakeDown: () => void;
};

function visitsAt(person: Person, cafeId: string) {
  return person.visits[cafeId] ?? 0;
}

/** My places this person also goes to, their strongest first. */
function sharedWith(person: Person, myCafes: Cafe[]) {
  return myCafes.filter((cafe) => visitsAt(person, cafe.id) > 0).sort((a, b) => visitsAt(person, b.id) - visitsAt(person, a.id));
}

/** Who is in a scope. The neighborhood deck alternates cafe people and neighbors. */
function inScope(scope: string, neighborhood: string, myCafes: Cafe[]) {
  if (scope !== neighborhoodScope) return membersOf(scope);
  const fromCafes = people.filter((p) => sharedWith(p, myCafes).length > 0);
  const neighbors = people.filter((p) => p.neighborhood === neighborhood && !fromCafes.includes(p));
  return Array.from({ length: Math.max(fromCafes.length, neighbors.length) })
    .flatMap((_, i) => [fromCafes[i], neighbors[i]])
    .filter((p): p is Person => Boolean(p));
}

function curiosityLine(person: Person, neighborhood: string, myCafes: Cafe[]) {
  const shared = sharedWith(person, myCafes);
  const neighbor = person.neighborhood === neighborhood;
  if (person.isNew) return `New in ${person.neighborhood} this month.`;
  if (shared.length >= 2) return shared.length === 2 && myCafes.length === 2 ? 'Goes to both of your cafes.' : `Goes to ${shared.length} of your cafes.`;
  if (shared.length === 0) return 'Lives in your neighborhood. Goes to other cafes.';
  return neighbor ? `Lives in your neighborhood and goes to ${shared[0].name}.` : `Goes to ${shared[0].name}, one of your places.`;
}

/** Anonymous: a cafe or a neighborhood, never a name. */
function hintFor(person: Person, neighborhood: string, myCafes: Cafe[]) {
  const cafe = sharedWith(person, myCafes)[0];
  if (cafe && tierFor(visitsAt(person, cafe.id)) === 'regular') return `One is a Regular at ${cafe.name}`;
  if (cafe) return `One is trying out ${cafe.name}`;
  if (person.neighborhood === neighborhood) return 'One lives in your neighborhood';
  return 'One lives in another part of town';
}

export function MeetScreen(props: Props) {
  const { profile, myCafes, allCafes, swipes, myCount, peopleCount, tonightUp, onChoose, onOpenCafe } = props;
  const [sheet, setSheet] = useState<'seen' | 'tonight' | null>(null);
  const scope = myCafes.some((c) => c.id === props.scope) ? props.scope : neighborhoodScope;

  const everyone = inScope(scope, profile.neighborhood, myCafes);
  const deck = everyone.filter((p) => !swipes[p.id]);
  const seenBy = people.filter((p) => p.sawYouToday);
  const hidden = !profile.showOnWall;
  const tonightCafe = tonightUp ? allCafes.find((c) => c.id === tonightUp.cafeId) : undefined;
  const isUp = !hidden && Boolean(tonightCafe);
  const scopeCafe = myCafes.find((c) => c.id === scope);
  const showDeck = !hidden && deck.length > 0;

  return (
    <>
      <div className="meet-stage">
        <div className={`meet-screen${showDeck ? '' : ' is-message'}${isUp ? ' is-up' : ''}`}>
          <div className="meet-top">
            <div className="meet-top-row">
              <button className="seen-button" onClick={() => setSheet('seen')}>
                {hidden
                  ? <span className="seen-label">You’re hidden</span>
                  : <><strong>{seenBy.length}</strong><span className="seen-label">{seenBy.length === 1 ? 'person saw' : 'people saw'} you today</span></>}
              </button>
              <div className="meet-top-end">
                {!hidden && !isUp && <button className="tonight-pill" onClick={() => setSheet('tonight')}>Be seen tonight</button>}
                <button className="people-button" onClick={props.onOpenPeople} aria-label={`Your people, ${peopleCount}`}>
                  <Users size={21} />
                  {peopleCount > 0 && <span className="nav-count">{peopleCount}</span>}
                </button>
              </div>
            </div>
            <div className="scope-chips" role="group" aria-label="Who to show">
              {[{ id: neighborhoodScope, name: 'My neighborhood' }, ...myCafes].map((item) => (
                <button key={item.id} className={scope === item.id ? 'scope-chip active' : 'scope-chip'} aria-pressed={scope === item.id} onClick={() => props.onScope(item.id)}>
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          {hidden ? (
            <div className="deck-message">
              <h2>You’re hidden right now</h2>
              <p>People can’t see you, so the deck is paused. Turn visibility back on in your profile.</p>
              <button className="button-dark" onClick={props.onOpenProfile}>Open my profile</button>
            </div>
          ) : deck.length === 0 ? (
            scopeCafe && everyone.length === 0 ? (
              <div className="deck-message">
                {tonightUp?.cafeId === scopeCafe.id ? <h2>No one else here yet.</h2> : (
                  <>
                    <h2>No one here yet. Put yourself up and be the first.</h2>
                    <button className="button-dark" onClick={() => setSheet('tonight')}>Be seen tonight</button>
                  </>
                )}
              </div>
            ) : (
              <DeckEnd
                scopeCafes={scopeCafe ? [scopeCafe] : myCafes}
                title={everyone.length === 0
                  ? 'No one here yet.'
                  : scopeCafe ? `You’ve seen everyone at ${scopeCafe.name}.` : 'You’ve seen everyone for now.'}
                myCount={myCount}
                visible={profile.showOnWall}
                onOpenCafe={onOpenCafe}
                onOpenDiscover={props.onOpenDiscover}
              />
            )
          ) : (
            <Deck
              key={scope}
              deck={deck}
              cardInfo={(person) => {
                const cafeId = scope !== neighborhoodScope
                  ? scope
                  : sharedWith(person, myCafes)[0]?.id ?? Object.keys(person.visits).sort((a, b) => person.visits[b] - person.visits[a])[0];
                return { cafe: allCafes.find((c) => c.id === cafeId), line: curiosityLine(person, profile.neighborhood, myCafes) };
              }}
              onChoose={onChoose}
              onOpenCafe={onOpenCafe}
            />
          )}

          <div className="meet-foot">
            {isUp && tonightCafe && (
              <div className="tonight-status">
                <button className="tonight-up" onClick={() => onOpenCafe(tonightCafe.id)}>You’re in {tonightCafe.name}’s Tonight row</button>
                <button className="tonight-takedown" onClick={props.onTakeDown}>Take down</button>
              </div>
            )}
            <p className="sample-note">Sample people, for the demo.</p>
          </div>
        </div>
      </div>

      {sheet === 'seen' && (
        <Sheet title={hidden ? 'You’re hidden' : 'Who saw you today'} onClose={() => setSheet(null)}>
          {hidden ? (
            <>
              <p className="sheet-copy">Nobody can see your profile while you’re hidden.</p>
              <button className="button-dark" onClick={props.onOpenProfile}>Change it in Profile</button>
            </>
          ) : (
            <>
              <ul className="hint-list">
                {seenBy.map((person) => <li key={person.id}>{hintFor(person, profile.neighborhood, myCafes)}</li>)}
              </ul>
              <p className="sheet-copy">Who saw you stays private until you both nod.</p>
              <p className="sample-note dark">Sample people, for the demo.</p>
            </>
          )}
        </Sheet>
      )}

      {sheet === 'tonight' && (
        <Sheet title="Be seen tonight" onClose={() => setSheet(null)}>
          {hidden ? (
            <>
              <p className="sheet-copy">You’re hidden. Turn visibility on to put yourself up.</p>
              <button className="button-dark" onClick={props.onOpenProfile}>Change it in Profile</button>
            </>
          ) : myCafes.length === 0 ? (
            <>
              <p className="sheet-copy">Add a cafe to your places first.</p>
              <button className="button-dark" onClick={props.onOpenDiscover}>Find a cafe</button>
            </>
          ) : (
            <TonightForm cafes={myCafes} initialCafeId={scopeCafe?.id} onSubmit={(cafeId, photo) => { props.onPutUp(cafeId, photo); setSheet(null); }} />
          )}
        </Sheet>
      )}
    </>
  );
}

type CardInfo = { cafe: Cafe | undefined; line: string };

function CardFace({ person, info, onOpenCafe }: { person: Person; info: CardInfo; onOpenCafe?: (cafeId: string) => void }) {
  const tier = info.cafe ? tierFor(visitsAt(person, info.cafe.id)) : 'none';
  return (
    <>
      <PersonFace person={person} alt={onOpenCafe ? person.name : ''} className="card-face" />
      <div className="card-info">
        <h2>{person.name}, {person.age}</h2>
        {info.cafe && tier !== 'none' && (
          <button className={`cafe-pill ${tier}`} tabIndex={onOpenCafe ? 0 : -1} onClick={() => onOpenCafe?.(info.cafe!.id)}>
            {tierLabel[tier]} at {info.cafe.name}
          </button>
        )}
        <p className="card-curiosity">{info.line}</p>
        <p className="card-coffee">{person.coffee}</p>
      </div>
    </>
  );
}

function Deck({ deck, cardInfo, onChoose, onOpenCafe }: { deck: Person[]; cardInfo: (person: Person) => CardInfo; onChoose: Props['onChoose']; onOpenCafe: Props['onOpenCafe'] }) {
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState<SwipeChoice | null>(null);
  const startX = useRef<number | null>(null);
  const [current, next] = deck;

  function reset() {
    startX.current = null;
    setDragging(false);
    setDragX(0);
  }

  function decide(choice: SwipeChoice) {
    if (leaving) return;
    startX.current = null;
    setDragging(false);
    const finish = () => {
      setLeaving(null);
      setDragX(0);
      onChoose(current.id, choice);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
    setLeaving(choice);
    window.setTimeout(finish, flyMs);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (leaving || event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
    startX.current = event.clientX;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (startX.current !== null) setDragX(event.clientX - startX.current);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (startX.current === null) return;
    const moved = event.clientX - startX.current;
    if (moved > swipeThreshold) decide('yes');
    else if (moved < -swipeThreshold) decide('no');
    else reset();
  }

  const direction = leaving ?? (dragX > 30 ? 'yes' : dragX < -30 ? 'no' : null);
  const transform = leaving
    ? `translateX(${leaving === 'yes' ? 130 : -130}%) rotate(${leaving === 'yes' ? 18 : -18}deg)`
    : `translateX(${dragX}px) rotate(${dragX / 22}deg)`;

  return (
    <>
      {next && (
        <div className="deck-card beneath" key={next.id} aria-hidden="true">
          <CardFace person={next} info={cardInfo(next)} />
        </div>
      )}
      <div
        className={dragging ? 'deck-card dragging' : 'deck-card'}
        key={current.id}
        style={{ transform }}
        aria-live="polite"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={reset}
      >
        {direction && <span className={`swipe-hint ${direction}`}>{direction === 'yes' ? 'Nod' : 'Not now'}</span>}
        <CardFace person={current} info={cardInfo(current)} onOpenCafe={onOpenCafe} />
      </div>
      <div className="deck-actions">
        <button className="swipe-no" onClick={() => decide('no')} disabled={Boolean(leaving)}><X size={22} /> Not now</button>
        <button className="swipe-yes" onClick={() => decide('yes')} disabled={Boolean(leaving)}><Hand size={22} /> Nod</button>
      </div>
    </>
  );
}

function DeckEnd({ title, scopeCafes, myCount, visible, onOpenCafe, onOpenDiscover }: { title: string; scopeCafes: Cafe[]; myCount: (id: string) => number; visible: boolean; onOpenCafe: (id: string) => void; onOpenDiscover: () => void }) {
  return (
    <div className="deck-message">
      <h2>{title}</h2>
      <p>{scopeCafes.length > 0 ? 'Open a cafe to see its people.' : 'Add a cafe to find its people.'}</p>
      {scopeCafes.map((cafe) => {
        const { total, regulars } = communityCounts(cafe.id, myCount(cafe.id), visible);
        const left = visitGoal - myCount(cafe.id);
        return (
          <article className="community-teaser" key={cafe.id}>
            <h3>{cafe.name}</h3>
            <p>{total} {total === 1 ? 'person' : 'people'} · {regulars} {regulars === 1 ? 'Regular' : 'Regulars'}</p>
            <p>{left > 0 ? `${left} ${left === 1 ? 'stamp' : 'stamps'} until you’re a Regular there.` : 'You’re a Regular there.'}</p>
            <button className="button-dark" onClick={() => onOpenCafe(cafe.id)} aria-label={`Open ${cafe.name}`}>Open community</button>
          </article>
        );
      })}
      {scopeCafes.length === 0 && <button className="button-dark" onClick={onOpenDiscover}>Find a cafe</button>}
    </div>
  );
}

function TonightForm({ cafes, initialCafeId, onSubmit }: { cafes: Cafe[]; initialCafeId?: string; onSubmit: (cafeId: string, photo: string) => void }) {
  const [cafeId, setCafeId] = useState(initialCafeId ?? cafes[0].id);
  const [photo, setPhoto] = useState('');
  const [error, setError] = useState('');

  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please choose an image file.'); return; }
    try { setPhoto(await readPhoto(file)); setError(''); } catch { setError('That image could not be opened. Try another one.'); }
  }

  return (
    <form className="tonight-form" onSubmit={(event) => { event.preventDefault(); if (photo) onSubmit(cafeId, photo); }}>
      <p className="sheet-copy">You go first in the cafe’s Tonight row until midnight. It shows you put yourself up, not that you’re there.</p>
      <label className="compose-photo tonight-photo">
        <input type="file" accept="image/*" onChange={pick} aria-label="Add a photo of today" />
        {photo ? <img src={photo} alt="Your photo for tonight" /> : <span>Add a photo of today</span>}
      </label>
      {error && <p className="field-error" role="alert">{error}</p>}
      <label className="field-label" htmlFor="tonight-cafe">Cafe</label>
      <select id="tonight-cafe" className="text-field" value={cafeId} onChange={(event) => setCafeId(event.target.value)}>
        {cafes.map((cafe) => <option key={cafe.id} value={cafe.id}>{cafe.name}</option>)}
      </select>
      <button className="button-dark compose-submit" type="submit" disabled={!photo}>Put me up</button>
    </form>
  );
}
