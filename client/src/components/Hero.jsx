import { useEffect, useState } from 'react';
import config from '../config.js';

const eventWords = ['Weddings', 'Concerts', 'Celebrations', 'Corporate Events'];
const barHeights = [18, 34, 52, 27, 68, 42, 82, 31, 57, 74, 24, 48, 90, 38, 62, 29, 78, 44, 56, 22, 70, 35, 86, 49, 64, 27, 76, 40, 58, 19, 83, 46, 67, 32, 92, 54];

export default function Hero() {
  const [wordIndex, setWordIndex] = useState(0);
  const [activeBars, setActiveBars] = useState([]);

 
useEffect(() => {
  const sectionByPath = {
    '/gallery': 'work',
    '/booking': 'book',
  };

  const sectionId = sectionByPath[
    window.location.pathname.replace(/\/$/, '')
  ];

  if (sectionId) {
    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView();
    });
  }

  const animatedSections = document.querySelectorAll(
    '.ihero, .moments-section, .about-section, .members-wrap, .gallery-section, .booking-invitation, .booking-section, .site-footer'
  );

  animatedSections.forEach((section) => {
    section.classList.add('scroll-scene');
  });

  if (!('IntersectionObserver' in window)) {
    animatedSections.forEach((section) => {
      section.classList.add('is-in-view', 'is-visible');
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view', 'is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: '0px 0px -8% 0px',
    }
  );

  animatedSections.forEach((section) => observer.observe(section));

  return () => observer.disconnect();
}, []);


  const toggleBar = (index) => {
    setActiveBars((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
  };

  return (
    <section className="ihero" id="top" aria-label="Soul Lift introduction">
      <div className="hero-grain" aria-hidden="true" />
      <div className="ihero-inner">
        <span className="ihero-eyebrow">LIVE MUSIC · UNFORGETTABLE MOMENTS</span>
        <p className="hero-kicker">THE SOUND OF YOUR CELEBRATION</p>
        <h1>{config.bandName}</h1>
        <p className="ihero-line">We bring your moment to life.</p>
        <p className="ihero-event-line" aria-live="polite">Made for <span key={eventWords[wordIndex]} className="ihero-word">{eventWords[wordIndex]}</span></p>
        <p className="ihero-tag">{config.tagline}</p>
        <div className="hero-actions">
          <a href="#book" className="btn primary">Plan your event <span aria-hidden="true">↗</span></a>
          <a href="#work" className="btn ghost">Explore our sound</a>
        </div>
      </div>
      <div className="ihero-eq-wrap">
        <p className="ihero-hint">A LITTLE FEELING OF THE RHYTHM — TAP THE BARS</p>
        <div className="ihero-eq" aria-label="Interactive soundwave decoration">
          {barHeights.map((height, index) => (
            <button
              key={index}
              type="button"
              className={`eq-bar ${activeBars.includes(index) ? 'hit' : ''}`}
              style={{ '--h': height, '--d': `${0.55 + (index % 7) * 0.13}s`, '--delay': `${(index % 9) * -0.17}s` }}
              onClick={() => toggleBar(index)}
              aria-label={`Toggle soundwave bar ${index + 1}`}
              aria-pressed={activeBars.includes(index)}
            />
          ))}
        </div>
        <div className="hero-bottomline"><span>ADDIS ABABA · ETHIOPIA</span><span>SCROLL TO EXPERIENCE <b>↓</b></span></div>
      </div>
    </section>
  );
}
