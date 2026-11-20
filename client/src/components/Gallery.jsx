import { useEffect, useMemo, useRef, useState } from 'react';
import gallery from '../gallery.js';
import { CATEGORIES, youtubeId, formatDate } from '../utils.js';

export default function Gallery() {
  const [category, setCategory] = useState('all');
  const [active, setActive] = useState(null);
  const railRef = useRef(null);

  const items = useMemo(() => gallery
    .filter((item) => category === 'all' || item.category === category)
    .sort((a, b) => new Date(b.date) - new Date(a.date)), [category]);

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && setActive(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const moveRail = (direction) => railRef.current?.scrollBy({ left: direction * Math.min(520, railRef.current.clientWidth * 0.8), behavior: 'smooth' });

  return (
    <section id="work" className="section gallery-section">
      <div className="gallery-topline"><span className="section-eyebrow">SELECTED WORK · 02</span><span className="gallery-count">{String(items.length).padStart(2, '0')} MOMENTS</span></div>
      <div className="gallery-heading-row">
        <div><h2>Beyond the <em>stage.</em></h2><p className="section-sub">A closer look at the sounds, people, and places that make every performance unique.</p></div>
        <div className="gallery-arrows"><button type="button" onClick={() => moveRail(-1)} aria-label="Scroll gallery left">←</button><button type="button" onClick={() => moveRail(1)} aria-label="Scroll gallery right">→</button></div>
      </div>
      <div className="filters" aria-label="Filter gallery">
        {CATEGORIES.map((item) => <button key={item.value} className={category === item.value ? 'chip active' : 'chip'} onClick={() => setCategory(item.value)}>{item.label}</button>)}
      </div>
      {items.length === 0 && <p className="muted center">Nothing here yet — check back soon!</p>}
      <div className="gallery-rail" ref={railRef}>
        {items.map((item, index) => {
          const videoId = item.kind === 'video' ? youtubeId(item.url) : null;
          const thumb = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : item.url;
          return (
            <button key={item.id} className="gallery-card" onClick={() => setActive(item)}>
              <span className="gallery-card-image"><img src={thumb} alt={item.title} loading="lazy" />{item.kind === 'video' && <span className="gallery-play">▶</span>}<span className="gallery-index">{String(index + 1).padStart(2, '0')}</span></span>
              <span className="gallery-card-info"><strong>{item.title}</strong><span>{[item.location, formatDate(item.date)].filter(Boolean).join(' · ')}</span></span>
            </button>
          );
        })}
      </div>
      <div className="gallery-footer"><span>MORE THAN MUSIC. A WHOLE EXPERIENCE.</span><a href="#book">MAKE A MOMENT WITH US ↗</a></div>
      {active && <div className="lightbox" onClick={() => setActive(null)}><div className="lightbox-body" onClick={(event) => event.stopPropagation()}><button className="close" onClick={() => setActive(null)} aria-label="Close">✕</button>{active.kind === 'video' && youtubeId(active.url) ? <iframe src={`https://www.youtube.com/embed/${youtubeId(active.url)}?autoplay=1`} title={active.title} allow="autoplay; encrypted-media; fullscreen" allowFullScreen /> : <img src={active.url} alt={active.title} />}<h3>{active.title}</h3>{active.description && <p>{active.description}</p>}</div></div>}
    </section>
  );
}
