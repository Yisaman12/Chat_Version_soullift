import { useMemo, useState } from 'react';
import { computeStats, money } from './stats.js';
import { MONTHS, todayKey } from '../../dateutil.js';

export default function Stats({ rows }) {
  const thisYear = new Date().getFullYear();
  const yearsInData = useMemo(
    () => [...new Set([thisYear, ...rows.map((r) => parseInt(r.event_date.slice(0, 4), 10))])].sort((a, b) => b - a),
    [rows, thisYear]
  );
  const [year, setYear] = useState(thisYear);
  const s = useMemo(() => computeStats(rows, year, todayKey()), [rows, year]);

  const cards = [
    { label: `Revenue ${year}`, value: money(s.revenue), sub: `${money(s.played)} played · ${money(s.upcomingRevenue)} upcoming` },
    { label: 'Shows', value: s.shows, sub: s.cancelled ? `${s.cancelled} cancelled` : 'none cancelled' },
    { label: 'Average per show', value: money(s.average) },
    { label: 'Deposits received', value: money(s.deposits), sub: `${money(s.outstanding)} still to collect` },
    { label: 'Busiest month', value: s.busiestMonth === null ? '-' : MONTHS[s.busiestMonth], sub: s.busiestMonth === null ? '' : `${s.months[s.busiestMonth].shows} shows` },
    { label: 'Best earning month', value: s.bestMonth === null ? '-' : MONTHS[s.bestMonth], sub: s.bestMonth === null ? '' : money(s.months[s.bestMonth].revenue) },
  ];

  return (
    <section className="adm-card">
      <div className="adm-row">
        <h2>Statistics</h2>
        <label className="adm-inline">Year
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {yearsInData.map((y) => <option key={y}>{y}</option>)}
          </select>
        </label>
      </div>

      <div className="adm-stats">
        {cards.map((c) => (
          <div className="adm-stat" key={c.label}>
            <span>{c.label}</span>
            <strong>{c.value}</strong>
            {c.sub && <small>{c.sub}</small>}
          </div>
        ))}
      </div>

      <h3>Revenue by month</h3>
      <div className="adm-bars">
        {s.months.map((m, i) => (
          <div className="adm-bar" key={i} title={`${MONTHS[i]}: ${money(m.revenue)}, ${m.shows} shows`}>
            <span className="adm-bar-val">{m.shows ? m.shows : ''}</span>
            <div className="adm-bar-track">
              <div className="adm-bar-fill" style={{ height: `${s.maxRevenue ? (m.revenue / s.maxRevenue) * 100 : 0}%` }} />
            </div>
            <span className="adm-bar-label">{MONTHS[i]}</span>
          </div>
        ))}
      </div>
      <p className="adm-note">Bar height = revenue. The number above a bar = how many shows that month.</p>

      <div className="adm-two">
        <div>
          <h3>By event type</h3>
          {s.byType.length === 0 ? <p className="adm-note">No confirmed shows in {year}.</p> : (
            <table className="adm-table">
              <thead><tr><th>Type</th><th>Shows</th><th>Revenue</th></tr></thead>
              <tbody>
                {s.byType.map((t) => (
                  <tr key={t.type}><td>{t.type}</td><td>{t.shows}</td><td>{money(t.revenue)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div>
          <h3>Year by year</h3>
          {s.years.length === 0 ? <p className="adm-note">Nothing yet.</p> : (
            <table className="adm-table">
              <thead><tr><th>Year</th><th>Shows</th><th>Revenue</th></tr></thead>
              <tbody>
                {s.years.map((y) => (
                  <tr key={y.year}><td>{y.year}</td><td>{y.shows}</td><td>{money(y.revenue)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <h3>Next shows</h3>
      {s.upcoming.length === 0 ? <p className="adm-note">No upcoming shows.</p> : (
        <ul className="adm-list">
          {s.upcoming.map((r) => (
            <li key={r.id}><strong>{r.event_date}</strong> · {r.client_name} · {r.event_type}{r.location ? ` · ${r.location}` : ''}</li>
          ))}
        </ul>
      )}
    </section>
  );
}