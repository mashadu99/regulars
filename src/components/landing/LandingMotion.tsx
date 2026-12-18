'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

const revealSelector = [
  '.landing-section > h2',
  '.landing-band > h2',
  '.landing-steps > li',
  '.landing-card',
  '.landing-cafes > li',
  '.landing-principle',
  '.landing-closing > *',
].join(',');

/** Smooth scrolling, scroll reveals and a light hero parallax. Renders nothing; skipped entirely for reduced motion. */
export function LandingMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.querySelector<HTMLElement>('.landing');
    if (!root) return;

    const lenis = new Lenis({ anchors: true });
    const phone = root.querySelector<HTMLElement>('.landing-phone');
    const onScroll = () => {
      if (phone) phone.style.transform = `translate3d(0, ${Math.min(window.scrollY * 0.08, 40).toFixed(1)}px, 0)`;
    };
    lenis.on('scroll', onScroll);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) continue;
          // A horizontally scrolling strip reveals as a whole, so cards past the edge are never stuck hidden.
          const group = entry.target.closest('.landing-cafes') ? Array.from(entry.target.parentElement?.children ?? []) : [entry.target];
          for (const el of group) {
            el.classList.add('is-visible');
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );

    const viewportHeight = window.innerHeight;
    root.querySelectorAll<HTMLElement>(revealSelector).forEach((el) => {
      // Anything already on screen stays put, so nothing flashes on load.
      if (el.getBoundingClientRect().top < viewportHeight) return;
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
      el.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(el), 5) * 80}ms`);
      el.classList.add('reveal');
      observer.observe(el);
    });
    root.classList.add('landing-js');

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      lenis.destroy();
      root.classList.remove('landing-js');
      root.querySelectorAll('.reveal').forEach((el) => el.classList.remove('reveal', 'is-visible'));
      if (phone) phone.style.transform = '';
    };
  }, []);

  return null;
}
