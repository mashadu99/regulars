'use client';

import { ArrowLeft, Camera, MessageCircle } from 'lucide-react';
import type { ChatMessage, Person } from '@/lib/regulars/demo-data';
import { PersonFace } from './Face';

export function PeopleView({
  connections,
  waitingOn,
  chats,
  onBack,
  onOpenNotes,
}: {
  connections: Person[];
  waitingOn: Person[];
  chats: Record<string, ChatMessage[]>;
  onBack: () => void;
  onOpenNotes: (personId: string) => void;
}) {
  return (
    <section aria-label="Your people">
      <button className="quiet-action" onClick={onBack}><ArrowLeft size={15} /> Back to Meet</button>
      <h1 className="people-title">Your people</h1>
      {connections.length === 0 && <p className="no-results">When you and someone both nod, they show up here.</p>}
      <div className="regular-list">
        {connections.map((person) => {
          const notes = (chats[person.id] ?? []).length;
          return (
            <article className="regular-row" key={person.id}>
              <PersonFace person={person} className="avatar" />
              <div className="regular-info"><h3>{person.name}</h3><p>{notes > 0 ? `${notes} ${notes === 1 ? 'note' : 'notes'}` : 'No notes yet'}</p></div>
              <div className="regular-actions">
                <a className="instagram-link" href={`https://www.instagram.com/${person.instagram}/`} target="_blank" rel="noreferrer" aria-label={`${person.name} on Instagram (demo profile)`} title={`@${person.instagram}`}><Camera size={17} /></a>
                <button className="chat-button" onClick={() => onOpenNotes(person.id)}><MessageCircle size={15} /><span>Leave a note</span></button>
              </div>
            </article>
          );
        })}
      </div>
      {waitingOn.length > 0 && <p className="wall-footnote">You nodded at {waitingOn.map((p) => p.name).join(', ')}. If they nod too, they move up here.</p>}
    </section>
  );
}
