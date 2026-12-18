'use client';

import { useState } from 'react';
import {
  averageOf,
  commonNoise,
  noiseLabel,
  type Noise,
  type Review,
} from '@/lib/regulars/demo-data';

type ScoreKey = 'coffee' | 'food' | 'work' | 'study';

const scoreFields: { key: ScoreKey; label: string }[] = [
  { key: 'coffee', label: 'Coffee' },
  { key: 'food', label: 'Food' },
  { key: 'work', label: 'Good for work' },
  { key: 'study', label: 'Good for studying' },
];

type Draft = Omit<Review, 'id' | 'cafeId' | 'author'>;

const emptyDraft: Draft = { coffee: 0, food: 0, work: 0, study: 0, noise: 'quiet', text: '' };

/** Short line for lists, e.g. "Coffee 4.5 · Quiet · Good for work". */
export function reviewSummary(reviews: Review[]) {
  if (reviews.length === 0) return 'No reviews yet';
  const parts = [`Coffee ${averageOf(reviews, 'coffee')!.toFixed(1)}`];
  const noise = commonNoise(reviews);
  if (noise) parts.push(noiseLabel[noise]);
  if ((averageOf(reviews, 'work') ?? 0) >= 3.5) parts.push('Good for work');
  else if ((averageOf(reviews, 'study') ?? 0) >= 3.5) parts.push('Good for studying');
  return parts.join(' · ');
}

function ScoreBar({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="score-row">
      <span className="score-label">{label}</span>
      <span className="score-track" aria-hidden="true"><span style={{ width: `${((value ?? 0) / 5) * 100}%` }} /></span>
      <span className="score-value">{value === null ? '–' : value.toFixed(1)}</span>
    </div>
  );
}

function RatingField({ name, label, value, onChange }: { name: string; label: string; value: number; onChange: (value: number) => void }) {
  return (
    <fieldset className="rating-field">
      <legend>{label}</legend>
      <div className="rating-options">
        {[1, 2, 3, 4, 5].map((score) => (
          <label key={score} className={value === score ? 'rating-option selected' : 'rating-option'}>
            <input type="radio" name={name} value={score} checked={value === score} onChange={() => onChange(score)} />
            <span>{score}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CafeReviews({
  cafeId,
  reviews,
  myReview,
  onSave,
}: {
  cafeId: string;
  reviews: Review[];
  myReview: Review | undefined;
  onSave: (draft: Draft) => void;
}) {
  const [draft, setDraft] = useState<Draft>(myReview ?? emptyDraft);
  const [editing, setEditing] = useState(!myReview);
  const complete = scoreFields.every((field) => draft[field.key] > 0);
  const noise = commonNoise(reviews);

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!complete) return;
    onSave({ ...draft, text: draft.text.trim() });
    setEditing(false);
  }

  return (
    <div className="reviews">
      <section className="score-card" aria-label="Ratings">
        <div className="score-card-head">
          <h3>What people think</h3>
          <span>{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
        </div>
        {scoreFields.map((field) => <ScoreBar key={field.key} label={field.label} value={averageOf(reviews, field.key)} />)}
        <div className="score-row"><span className="score-label">Noise</span><span className="score-noise">{noise ? noiseLabel[noise] : '–'}</span></div>
      </section>

      {editing ? (
        <form className="review-form" onSubmit={save}>
          <h3>{myReview ? 'Edit your review' : 'Rate this cafe'}</h3>
          <p className="review-hint">1 is low, 5 is great. It helps others pick the right spot.</p>
          {scoreFields.map((field) => (
            <RatingField
              key={field.key}
              name={`${cafeId}-${field.key}`}
              label={field.label}
              value={draft[field.key]}
              onChange={(value) => setDraft((current) => ({ ...current, [field.key]: value }))}
            />
          ))}
          <fieldset className="rating-field">
            <legend>How loud is it?</legend>
            <div className="rating-options">
              {(Object.keys(noiseLabel) as Noise[]).map((option) => (
                <label key={option} className={draft.noise === option ? 'rating-option wide selected' : 'rating-option wide'}>
                  <input type="radio" name={`${cafeId}-noise`} value={option} checked={draft.noise === option} onChange={() => setDraft((current) => ({ ...current, noise: option }))} />
                  <span>{noiseLabel[option]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="review-text-label" htmlFor={`${cafeId}-text`}>Your take</label>
          <textarea id={`${cafeId}-text`} value={draft.text} onChange={(event) => setDraft((current) => ({ ...current, text: event.target.value }))} placeholder="What should someone know before they come?" maxLength={400} rows={3} />
          <div className="review-actions">
            {myReview && <button type="button" className="quiet-action" onClick={() => { setDraft(myReview); setEditing(false); }}>Cancel</button>}
            <button type="submit" className="button-dark" disabled={!complete}>Save review</button>
          </div>
          {!complete && <p className="review-hint">Pick a score for each of the four ratings to save.</p>}
        </form>
      ) : (
        <div className="review-done">
          <p>Your review is saved.</p>
          <button className="quiet-action" onClick={() => setEditing(true)}>Edit your review</button>
        </div>
      )}

      <section className="review-list" aria-label="Reviews">
        {reviews.map((review) => (
          <article className="review-item" key={review.id}>
            <div className="review-item-head">
              <strong>{review.author}</strong>
              <span>Coffee {review.coffee} · Food {review.food} · Work {review.work} · Study {review.study} · {noiseLabel[review.noise]}</span>
            </div>
            {review.text && <p>{review.text}</p>}
          </article>
        ))}
      </section>
    </div>
  );
}
