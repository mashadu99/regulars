/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Coffee, Users, UserRound } from 'lucide-react';
import { starterCafes } from '@/lib/regulars/demo-data';
import { DemoButton } from '@/components/landing/DemoButton';
import { LandingMotion } from '@/components/landing/LandingMotion';

export const metadata: Metadata = {
  title: 'Regulars - Meet the regulars of your Tel Aviv cafes',
  description:
    'A community app for Tel Aviv cafe regulars. Mark your cafes, become a Regular by showing up, read and write reviews, and meet the regulars at your cafe.',
};

const steps = [
  { title: 'Pick your cafes', text: 'Mark the places you already love, or the ones you want to get to know.' },
  { title: 'Keep showing up', text: 'Visit again and again. After a few visits you become a Regular there.' },
  { title: 'Meet the people next to you', text: 'See who else sits at your cafes, and say hello over a coffee.' },
];

const features = [
  { icon: BookOpen, title: 'Cafe reviews', text: 'Honest notes from people who actually go there, on the coffee, the seats and the mood.' },
  { icon: Users, title: 'Meet', text: 'See the regulars from your cafes. Say hello to the ones you would like to meet.' },
  { icon: UserRound, title: 'Profiles', text: 'Show your usual order, your cafes and how often you show up. Share only what you like.' },
];

const principles = [
  { title: 'You stay in control', text: 'Only a mutual yes opens a chat. Nobody is told if you pass.' },
  { title: 'No GPS tracking', text: 'We do not follow your location. You choose which cafes are yours.' },
  { title: 'Your own pace', text: 'Come by when you feel like it. There is nothing to keep up and nothing to prove.' },
];

export default function WelcomePage() {
  return (
    <div className="landing">
      <LandingMotion />
      <header className="landing-header">
        <Link className="brand" href="/welcome">
          <span className="brand-mark" aria-hidden="true"><Coffee size={18} strokeWidth={1.8} /></span>
          regulars
        </Link>
        <Link className="landing-signin" href="/login">Sign in</Link>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <h1>Your cafes have regulars. Meet them.</h1>
            <p className="landing-lead">
              A community for Tel Aviv cafe goers. Find your places, become a Regular, and meet the people who sit there too.
            </p>
            <div className="landing-actions">
              <DemoButton className="landing-btn landing-btn-primary">Try the demo</DemoButton>
              <Link className="landing-btn landing-btn-secondary" href="/login">Join with email</Link>
            </div>
          </div>
          <div className="landing-phone">
            <img src="/landing-app-screen.png" alt="The Regulars app showing a list of your cafes and your Regular status" />
          </div>
        </section>

        <section className="landing-section" aria-labelledby="how-title">
          <h2 id="how-title">How it works</h2>
          <ol className="landing-steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className="landing-step-num">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="landing-section landing-band" aria-labelledby="features-title">
          <h2 id="features-title">What you get</h2>
          <div className="landing-grid">
            {features.map(({ icon: Icon, title, text }) => (
              <article className="landing-card" key={title}>
                <span className="landing-icon" aria-hidden="true"><Icon size={20} strokeWidth={1.8} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section" aria-labelledby="cafes-title">
          <h2 id="cafes-title">Cafes in the demo</h2>
          <ul className="landing-cafes">
            {starterCafes.map((cafe) => (
              <li key={cafe.id}>
                <img src={cafe.photo} alt="" />
                <strong>{cafe.name}</strong>
                <span>{cafe.neighborhood}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="landing-section landing-band" aria-labelledby="principles-title">
          <h2 id="principles-title">How we keep it comfortable</h2>
          <div className="landing-grid">
            {principles.map((item) => (
              <article className={`landing-principle${item.title === 'You stay in control' ? ' landing-principle-pink' : ''}`} key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-closing" aria-labelledby="closing-title">
          <h2 id="closing-title">Take a look around</h2>
          <p>The demo opens right away. No account needed.</p>
          <div className="landing-actions landing-actions-center">
            <DemoButton className="landing-btn landing-btn-primary">Try the demo</DemoButton>
            <Link className="landing-btn landing-btn-secondary" href="/login">Join with email</Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>Regulars, a demo for Tel Aviv cafe regulars</span>
        <Link href="/login">Sign in</Link>
      </footer>
    </div>
  );
}
