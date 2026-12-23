'use client';

import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { neighborhoods, people, type Cafe } from '@/lib/regulars/demo-data';
import { PersonFace } from './Face';

export function FirstRun({ cafes, initialCafes, onDone }: { cafes: Cafe[]; initialCafes: string[]; onDone: (neighborhood: string, cafeIds: string[]) => void }) {
  const [neighborhood, setNeighborhood] = useState('');
  const [picked, setPicked] = useState(initialCafes);

  return (
    <main className="first-run">
      {!neighborhood ? (
        <>
          <h1>Where do you live?</h1>
          <div className="first-run-faces" aria-hidden="true">
            {people.slice(0, 6).map((person) => <PersonFace key={person.id} person={person} />)}
          </div>
          <p className="first-run-note">Sample people, for the demo.</p>
          <p>Pick your neighborhood. No address, no location tracking.</p>
          <div className="pick-list">
            {neighborhoods.map((name) => <button key={name} className="pick" onClick={() => setNeighborhood(name)}>{name}</button>)}
          </div>
        </>
      ) : (
        <>
          <button className="first-run-back" onClick={() => setNeighborhood('')}><ArrowLeft size={16} /> {neighborhood}</button>
          <h1>Which cafes are yours?</h1>
          <p>Pick at least one. You don’t need to have stamped a visit.</p>
          <div className="pick-list">
            {cafes.map((cafe) => {
              const on = picked.includes(cafe.id);
              return (
                <button key={cafe.id} className={on ? 'pick on' : 'pick'} aria-pressed={on} onClick={() => setPicked((current) => (on ? current.filter((id) => id !== cafe.id) : [...current, cafe.id]))}>
                  {cafe.name}
                  {on && <Check size={18} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <button className="first-run-done" disabled={picked.length === 0} onClick={() => onDone(neighborhood, picked)}>See the people</button>
        </>
      )}
    </main>
  );
}
