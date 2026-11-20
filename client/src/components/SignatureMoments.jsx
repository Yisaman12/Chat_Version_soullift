import gallery from '../gallery.js';
import { youtubeId } from '../utils.js';

const featured = [
  { category: 'concert', title: 'The live experience', note: 'Big sound. Shared energy.', index: 0 },
  { category: 'wedding', title: 'A day to remember', note: 'The soundtrack to your story.', index: 3 },
  { category: 'event', title: 'A room full of life', note: 'Music that brings people together.', index: 2 },
];

export default function SignatureMoments() {
  const moments = featured.map((feature) => {
    const item = gallery.find((entry) => entry.category === feature.category) || gallery[feature.index] || gallery[0];
    if (!item) return null;
    const videoId = item.kind === 'video' ? youtubeId(item.url) : null;
    return { ...feature, item, image: videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : item.url };
  }).filter(Boolean);

  return (
    <section className="moments-section section" id="moments">
      <div className="section-heading moments-heading">
        <span className="section-eyebrow">THE SOUL LIFT EXPERIENCE · 01</span>
        <h2>Moments that <em>stay with you.</em></h2>
        <p className="section-sub">Every event has its own energy. We bring the music, the feeling, and the moments people remember.</p>
      </div>
      <div className="moments-grid">
        {moments.map(({ item, image, title, note }, index) => (
          <a className={`moment-card moment-card-${index + 1}`} href="#work" key={`${item.id}-${title}`}>
            <img src={image} alt={item.title} loading="lazy" />
            <span className="moment-number">0{index + 1}</span>
            <span className="moment-copy"><small>{note}</small><strong>{title}</strong><span className="moment-link">VIEW THE MOMENTS ↗</span></span>
          </a>
        ))}
      </div>
    </section>
  );
}
