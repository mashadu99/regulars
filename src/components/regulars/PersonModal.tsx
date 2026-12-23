'use client';

import { Check, Hand, MessageCircle, X } from 'lucide-react';
import type { Person } from '@/lib/regulars/demo-data';
import { ProfileCard } from './ProfileCard';

/** 'hidden': I turned visibility off, so I can't nod. */
export type NodState = 'open' | 'nodded' | 'connected' | 'hidden';

export function NodButton({ state, onNod, onOpenNotes, name }: { state: NodState; onNod: () => void; onOpenNotes: () => void; name: string }) {
  if (state === 'connected') return <button className="nod-button connected" onClick={onOpenNotes}><MessageCircle size={16} /> Notes</button>;
  if (state === 'nodded') return <button className="nod-button done" disabled aria-label={`You nodded at ${name}`}><Check size={16} /> Nodded</button>;
  if (state === 'hidden') {
    return (
      <span className="nod-blocked">
        <button className="nod-button" disabled><Hand size={16} /> Nod</button>
        <span>You’re hidden</span>
      </span>
    );
  }
  return <button className="nod-button" onClick={onNod} aria-label={`Nod at ${name}`}><Hand size={16} /> Nod</button>;
}

export function PersonModal({
  person,
  placeLine,
  state,
  onNod,
  onOpenNotes,
  onClose,
  children,
}: {
  person: Person;
  placeLine: string;
  state: NodState;
  onNod: () => void;
  onOpenNotes: () => void;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} onKeyDown={(event) => { if (event.key === 'Escape') onClose(); }}>
      <section className="profile-modal" role="dialog" aria-modal="true" aria-label={`${person.name}’s profile`}>
        <button className="close-button profile-modal-close" onClick={onClose} aria-label="Close profile" autoFocus><X size={19} /></button>
        <ProfileCard name={`${person.name}, ${person.age}`} initials={person.initials} color={person.color} photos={[person.photo]} coffee={person.coffee} placeLine={placeLine}>
          {children}
          <div className="profile-modal-actions">
            <NodButton state={state} name={person.name} onNod={onNod} onOpenNotes={() => { onClose(); onOpenNotes(); }} />
          </div>
        </ProfileCard>
      </section>
    </div>
  );
}
