'use client';

import { useState } from 'react';
import type { Person } from '@/lib/regulars/demo-data';
import { Face } from './Face';

/** A profile card, shared by the profile modal and the "how others see you" preview. */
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
  color: Person['color'];
  photos?: string[];
  coffee: string;
  placeLine: string;
  children?: React.ReactNode;
}) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const index = Math.min(photoIndex, Math.max(photos.length - 1, 0));
  return (
    <div className="profile-card">
      <div className="profile-card-photo">
        <Face src={photos[index]} initials={initials} color={color} alt={photos.length > 1 ? `${name}, photo ${index + 1} of ${photos.length}` : name} />
        {photos.length > 1 && (
          <div className="photo-dots">
            {photos.map((_, i) => (
              <button key={i} type="button" className={i === index ? 'active' : ''} onClick={() => setPhotoIndex(i)} aria-label={`Show photo ${i + 1}`} />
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
