'use client';

import { useState } from 'react';
import type { Person, Profile } from '@/lib/regulars/demo-data';

/** A face: the photo, or a bold block with initials when there is none or it fails to load. */
export function Face({
  src,
  initials,
  color,
  alt = '',
  className = '',
}: {
  src?: string;
  initials: string;
  color: Person['color'];
  alt?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState('');
  const show = src && failed !== src;
  return (
    <span className={`face face-${color} ${className}`}>
      {show
        ? <img src={src} alt={alt} draggable={false} onError={() => setFailed(src)} />
        : <span className="face-initials" role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>{initials}</span>}
    </span>
  );
}

export function PersonFace({ person, alt, className }: { person: Person; alt?: string; className?: string }) {
  return <Face src={person.photo} initials={person.initials} color={person.color} alt={alt} className={className} />;
}

export function myInitial(profile: Pick<Profile, 'name'>) {
  return (profile.name.trim()[0] ?? 'Y').toUpperCase();
}
