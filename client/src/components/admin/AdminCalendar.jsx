import { useState } from 'react';
import { dateKey, WEEK, monthCells, monthTitle } from '../../dateutil.js';
import '../../calendar.css';

// Month calendar for the admin.
//  - occupied days show the client's name; click one to edit that booking
//  - free days: click one or more to start a new booking
export default function AdminCalendar({ rows, requests = [], selected, editingId, onToggle, onOpen }) {
  const now = new Date();
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const go = (delta) => {
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  const occupied = {};
  rows.filter((r) => r.status === 'confirmed').forEach((r) => { occupied[r.event_date] = r; });

  const requested = {};
  requests.forEach((q) => q.dates.forEach((d) => { requested[d] = requested[d] || q.name; }));

  return (
    <div className="cal admin-cal">
      <div className="cal-head">
        <button type="button" onClick={() => go(-1)} aria-label="Previous month">‹</button>
        <strong>{monthTitle(view.y, view.m)}</strong>
        <button type="button" onClick={() => go(1)} aria-label="Next month">›</button>
      </div>
      <div className="cal-grid">
        {WEEK.map((w) => <span key={w} className="cal-week">{w}</span>)}
        {monthCells(view.y, view.m).map((d, i) => {
          if (!d) return <span key={`e${i}`} />;
          const k = dateKey(view.y, view.m, d);
          const r = occupied[k];
          const cls = ['cal-day', 'adm-day', r && 'occ', selected.includes(k) && 'selected', r && r.id === editingId && 'editing', !r && requested[k] && 'req']
            .filter(Boolean).join(' ');
          return (
            <button key={k} type="button" className={cls} onClick={() => (r ? onOpen(r) : onToggle(k))}
                    title={r ? `${r.client_name} (${r.event_type})` : requested[k] ? `Requested by ${requested[k]}` : 'Free day'}>
              <span>{d}</span>
              {r && <small>{r.client_name}</small>}
              {!r && requested[k] && <small>? {requested[k]}</small>}
            </button>
          );
        })}
      </div>
      <div className="cal-legend">
        <span><i className="dot sel" /> Selected for a new booking</span>
        <span><i className="dot occ" /> Occupied (click to edit)</span>
        <span>? = requested, not confirmed yet</span>
      </div>
    </div>
  );
}