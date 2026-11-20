// All the dashboard numbers are calculated here from the list of bookings.
import { CURRENCY, money } from '../../packages.js';
export { CURRENCY, money };
export const EVENT_TYPES = ['Wedding', 'Concert', 'Corporate event', 'Birthday / Party', 'Other'];

const sum = (arr, k) => arr.reduce((t, r) => t + Number(r[k] || 0), 0);

export function computeStats(rows, year, today) {
  const confirmedAll = rows.filter((r) => r.status === 'confirmed');
  const inYear = rows.filter((r) => r.event_date.startsWith(String(year)));
  const confirmed = inYear.filter((r) => r.status === 'confirmed');
  const cancelled = inYear.filter((r) => r.status === 'cancelled');

  const months = Array.from({ length: 12 }, () => ({ shows: 0, revenue: 0 }));
  confirmed.forEach((r) => {
    const m = parseInt(r.event_date.slice(5, 7), 10) - 1;
    months[m].shows += 1;
    months[m].revenue += Number(r.price || 0);
  });

  const revenue = sum(confirmed, 'price');
  const deposits = sum(confirmed, 'deposit');
  const played = sum(confirmed.filter((r) => r.event_date <= today), 'price');

  const typeMap = {};
  confirmed.forEach((r) => {
    const t = r.event_type || 'Other';
    typeMap[t] = typeMap[t] || { type: t, shows: 0, revenue: 0 };
    typeMap[t].shows += 1;
    typeMap[t].revenue += Number(r.price || 0);
  });
  const byType = Object.values(typeMap).sort((a, b) => b.revenue - a.revenue || b.shows - a.shows);

  const maxShows = Math.max(...months.map((m) => m.shows));
  const maxRevenue = Math.max(...months.map((m) => m.revenue));

  const yearMap = {};
  confirmedAll.forEach((r) => {
    const y = r.event_date.slice(0, 4);
    yearMap[y] = yearMap[y] || { year: y, shows: 0, revenue: 0 };
    yearMap[y].shows += 1;
    yearMap[y].revenue += Number(r.price || 0);
  });
  const years = Object.values(yearMap).sort((a, b) => b.year - a.year);

  return {
    shows: confirmed.length,
    revenue,
    average: confirmed.length ? revenue / confirmed.length : 0,
    deposits,
    outstanding: revenue - deposits,
    played,
    upcomingRevenue: revenue - played,
    cancelled: cancelled.length,
    months,
    maxRevenue,
    busiestMonth: maxShows > 0 ? months.findIndex((m) => m.shows === maxShows) : null,
    bestMonth: maxRevenue > 0 ? months.findIndex((m) => m.revenue === maxRevenue) : null,
    byType,
    years,
    upcoming: confirmedAll.filter((r) => r.event_date >= today).sort((a, b) => a.event_date.localeCompare(b.event_date)).slice(0, 5),
  };
}

export function toCsv(rows) {
  const cols = ['event_date', 'client_name', 'event_type', 'location', 'price', 'deposit', 'status', 'notes'];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}