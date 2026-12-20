'use client';

import { useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { tierLabel, type Person, type SwipeChoice, type Tier } from '@/lib/regulars/demo-data';

export type Suggestion = { person: Person; cafeName: string; tier: Tier; together?: string | null };

const swipeThreshold = 110;

/** A profile card, shared by the Meet deck and the "how others see you" preview. */
export function ProfileCard({
  name,
  initials,
  color,
  photos = [],
  coffee,
  placeLine,
  children,
}: {
  name: string;
  initials: string;
  color: string;
  photos?: string[];
  coffee: string;
  placeLine: string;
  children?: React.ReactNode;
}) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const photo = photos[photoIndex];
  return (
    <div className="profile-card">
      <div className={`profile-card-photo avatar-${color}`}>
        {photo ? <img src={photo} alt={`${name}, photo ${photoIndex + 1} of ${photos.length}`} draggable={false} /> : <span aria-hidden="true">{initials}</span>}
        {photos.length > 1 && (
          <div className="photo-dots">
            {photos.map((_, index) => (
              <button key={index} type="button" className={index === photoIndex ? 'active' : ''} onClick={() => setPhotoIndex(index)} aria-label={`Show photo ${index + 1}`} />
            ))}
          </div>
        )}
      </div>
      <div className="profile-card-body">
        <h3>{name}</h3>
        <p className="profile-card-place">{placeLine}</p>
        <p className="profile-card-prompt">How I like my coffee</p>
        <p className="profile-card-answer">{coffee || 'Not filled in yet.'}</p>
        {children}
      </div>
    </div>
  );
}

export function MeetDeck({ suggestions, onChoose }: { suggestions: Suggestion[]; onChoose: (personId: string, choice: SwipeChoice) => void }) {
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef<number | null>(null);
  const current = suggestions[0];

  if (!current) {
    return (
      <div className="empty-state">
        <h3>No new people for now</h3>
        <p>Stamp more visits, or add more cafes. When someone new comes to your places, they will show up here.</p>
      </div>
    );
  }

  const { person, cafeName, tier, together } = current;

  function decide(choice: SwipeChoice) {
    setDragX(0);
    setDragging(false);
    startX.current = null;
    onChoose(person.id, choice);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('button')) return;
    startX.current = event.clientX;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (startX.current === null) return;
    setDragX(event.clientX - startX.current);
  }

  function onPointerUp() {
    if (startX.current === null) return;
    if (dragX > swipeThreshold) decide('yes');
    else if (dragX < -swipeThreshold) decide('no');
    else { setDragX(0); setDragging(false); startX.current = null; }
  }

  const hint = dragX > 40 ? 'yes' : dragX < -40 ? 'no' : null;

  return (
    <div className="meet-deck">
      <div
        className={dragging ? 'swipe-card dragging' : 'swipe-card'}
        style={{ transform: `translateX(${dragX}px) rotate(${dragX / 30}deg)` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {hint && <span className={`swipe-hint ${hint}`}>{hint === 'yes' ? 'Say hi' : 'Not now'}</span>}
        <ProfileCard
          name={person.name}
          initials={person.initials}
          color={person.color}
          coffee={person.coffee}
          placeLine={`${tier === 'none' ? 'Visits' : tierLabel[tier]} at ${cafeName}`}
        >
          {together && <p className="together-line">{together}</p>}
        </ProfileCard>
      </div>
      <div className="swipe-buttons">
        <button className="swipe-no" onClick={() => decide('no')}><X size={18} /> Not now</button>
        <button className="swipe-yes" onClick={() => decide('yes')}><Check size={18} /> Say hi</button>
      </div>
      <p className="swipe-note">Swipe or tap. Nobody is told if you say not now. {suggestions.length - 1 > 0 ? `${suggestions.length - 1} more after this.` : 'This is the last one for now.'}</p>
    </div>
  );
}
