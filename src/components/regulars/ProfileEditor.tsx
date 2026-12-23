'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { maxPhotos, neighborhoods, type Profile } from '@/lib/regulars/demo-data';
import { ProfileCard } from './ProfileCard';

/** Shrinks a photo so three of them fit in browser storage. */
export function readPhoto(file: File, maxSide = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image')); };
    image.src = url;
  });
}

export function ProfileEditor({
  profile,
  onChange,
  placeLine,
}: {
  profile: Profile;
  onChange: (profile: Profile) => void;
  placeLine: string;
}) {
  const [photoError, setPhotoError] = useState('');

  async function addPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setPhotoError('Please choose an image file.'); return; }
    try {
      const photo = await readPhoto(file);
      setPhotoError('');
      onChange({ ...profile, photos: [...profile.photos, photo].slice(0, maxPhotos) });
    } catch {
      setPhotoError('That image could not be opened. Try another one.');
    }
  }

  function removePhoto(index: number) {
    onChange({ ...profile, photos: profile.photos.filter((_, i) => i !== index) });
  }

  const initial = (profile.name.trim()[0] ?? 'Y').toUpperCase();

  return (
    <div className="profile-layout">
      <form className="profile-form" onSubmit={(event) => event.preventDefault()}>
        <fieldset className="photo-fieldset">
          <legend>Photos <span>{profile.photos.length} of {maxPhotos}</span></legend>
          <div className="photo-grid">
            {Array.from({ length: maxPhotos }).map((_, index) => {
              const photo = profile.photos[index];
              if (photo) {
                return (
                  <div className="photo-slot filled" key={index}>
                    <img src={photo} alt={`Your photo ${index + 1}`} />
                    <button type="button" className="photo-remove" onClick={() => removePhoto(index)} aria-label={`Remove photo ${index + 1}`}><X size={15} /></button>
                  </div>
                );
              }
              if (index === profile.photos.length) {
                return (
                  <label className="photo-slot add" key={index}>
                    <input type="file" accept="image/*" onChange={addPhoto} />
                    <Plus size={20} aria-hidden="true" />
                    <span>Add photo</span>
                  </label>
                );
              }
              return <div className="photo-slot" key={index} aria-hidden="true" />;
            })}
          </div>
          {photoError && <p className="field-error" role="alert">{photoError}</p>}
        </fieldset>

        <label className="field-label" htmlFor="profile-name">Your name</label>
        <input id="profile-name" className="text-field" value={profile.name} onChange={(event) => onChange({ ...profile, name: event.target.value })} placeholder="First name is enough" maxLength={40} />

        <label className="field-label" htmlFor="profile-neighborhood">Neighborhood</label>
        <select id="profile-neighborhood" className="text-field" value={profile.neighborhood} onChange={(event) => onChange({ ...profile, neighborhood: event.target.value })}>
          {neighborhoods.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>

        <label className="field-label" htmlFor="profile-coffee">How I like my coffee</label>
        <textarea id="profile-coffee" className="text-field" value={profile.coffee} onChange={(event) => onChange({ ...profile, coffee: event.target.value })} placeholder="Cortado, window seat, no laptop on weekends…" maxLength={140} rows={3} />
        <span className="field-count">{profile.coffee.length}/140</span>

        <label className="field-label" htmlFor="profile-instagram">Instagram</label>
        <div className="handle-field">
          <span aria-hidden="true">@</span>
          <input id="profile-instagram" value={profile.instagram} onChange={(event) => onChange({ ...profile, instagram: event.target.value.replace(/^@/, '').replace(/\s/g, '') })} placeholder="yourname" maxLength={30} />
        </div>
        <p className="field-hint">Only people you both nod with see your Instagram.</p>

        <label className="visibility-toggle">
          <input type="checkbox" checked={profile.showOnWall} onChange={(event) => onChange({ ...profile, showOnWall: event.target.checked })} />
          <span>Show me to people nearby and at my cafes</span>
        </label>
        <p className="field-hint">Saved automatically in this browser.</p>
      </form>

      <aside className="profile-preview" aria-label="How others see you">
        <p className="preview-label">How others see you</p>
        <ProfileCard
          name={profile.name.trim() || 'You'}
          initials={initial}
          color="sand"
          photos={profile.photos}
          coffee={profile.coffee.trim()}
          placeLine={placeLine}
        />
      </aside>
    </div>
  );
}
