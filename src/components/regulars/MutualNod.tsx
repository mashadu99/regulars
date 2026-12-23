'use client';

import { useEffect, useState } from 'react';
import type { Person, Profile } from '@/lib/regulars/demo-data';
import { Face, PersonFace, myInitial } from './Face';

/** A double tap on Nod must not dismiss the screen it just opened. */
const armMs = 400;

export function MutualNod({ person, profile, cafeName, onNote, onLater }: {
  person: Person;
  profile: Profile;
  cafeName?: string;
  onNote: () => void;
  onLater: () => void;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setArmed(true), armMs);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="mutual" role="dialog" aria-modal="true" aria-labelledby="mutual-title" onKeyDown={(event) => { if (event.key === 'Escape' && armed) onLater(); }}>
      <div className="mutual-body">
        <div className="mutual-faces" aria-hidden="true">
          <Face src={profile.photos[0]} initials={myInitial(profile)} color="sand" />
          <PersonFace person={person} />
        </div>
        <h2 id="mutual-title">You and {person.name} both nodded</h2>
        {cafeName && <p>You both go to {cafeName}.</p>}
        <p className="mutual-handle">
          <a href={`https://www.instagram.com/${person.instagram}/`} target="_blank" rel="noreferrer" onClick={(event) => { if (!armed) event.preventDefault(); }}>@{person.instagram}</a>
        </p>
        <button className="mutual-note" autoFocus onClick={() => { if (armed) onNote(); }}>Leave a note</button>
        <button className="mutual-later" onClick={() => { if (armed) onLater(); }}>Later</button>
      </div>
    </div>
  );
}
