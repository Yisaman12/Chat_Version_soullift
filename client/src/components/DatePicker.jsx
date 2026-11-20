import { useState } from 'react';
import { dateKey, WEEK, todayKey, monthCells, monthTitle } from '../dateutil.js';
import '../calendar.css';

// Calendar where visitors can pick MORE THAN ONE day.
// Booked days (from the admin dashboard) and past days can't be picked.
export default function DatePicker({ selected, onChange, booked = [] }) {
  const now = new Date();
  const today = todayKey();
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });

  const go = (delta) => {
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };
  const canGoBack = view.y * 12 + view.m > now.getFullYear() * 12 + now.getMonth();
  const toggle = (k) =>
    onChange(selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k].sort());

  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" onClick={() => go(-1)} disabled={!canGoBack} aria-label="Previous month">‹</button>
        <strong>{monthTitle(view.y, view.m)}</strong>
        <button type="button" onClick={() => go(1)} aria-label="Next month">›</button>
      </div>

      <div className="cal-grid">
        {WEEK.map((w) => <span key={w} className="cal-week">{w}</span>)}
        {monthCells(view.y, view.m).map((d, i) => {
          if (!d) return <span key={`e${i}`} />;
          const k = dateKey(view.y, view.m, d);
          const isBooked = booked.includes(k);
          const isPast = k < today;
          const isSel = selected.includes(k);
          const cls = ['cal-day', isSel && 'selected', isBooked && 'booked', isPast && 'past']
            .filter(Boolean).join(' ');
          return (
            <button key={k} type="button" className={cls} disabled={isBooked || isPast}
                    title={isBooked ? 'Not available' : ''} onClick={() => toggle(k)}>
              {d}
            </button>
          );
        })}
      </div>

      <div className="cal-legend">
        <span><i className="dot sel" /> Your dates</span>
        <span><i className="dot bk" /> Not available</span>
      </div>

      {selected.length > 0 && (
        <p className="cal-picked">
          Selected: {selected.join(', ')}{' '}
          <button type="button" className="cal-clear" onClick={() => onChange([])}>Clear</button>
        </p>
      )}
    </div>
  );
}