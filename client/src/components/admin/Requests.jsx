import { useState } from 'react';
import { supabase } from '../../supabase.js';
import { money } from './stats.js';

// Phone numbers starting with 0 are treated as Ethiopian (+251) for the WhatsApp link.
const waLink = (phone) => {
  let d = phone.replace(/\D/g, '');
  if (d.startsWith('0')) d = '251' + d.slice(1);
  return `https://wa.me/${d}`;
};

export default function Requests({ requests, occupied, onApprove, onChanged }) {
  const [busy, setBusy] = useState(null);

  const decline = async (r) => {
    if (!window.confirm(`Decline the request from ${r.name}?`)) return;
    setBusy(r.id);
    await supabase.from('booking_requests').update({ status: 'declined' }).eq('id', r.id);
    setBusy(null);
    onChanged();
  };

  if (requests.length === 0) {
    return (
      <section className="adm-card">
        <h2>New requests</h2>
        <p className="adm-note">No new booking requests.</p>
      </section>
    );
  }

  return (
    <section className="adm-card adm-requests">
      <h2>New requests <span className="adm-badge">{requests.length}</span></h2>
      <div className="adm-req-list">
        {requests.map((r) => (
          <div className="adm-req" key={r.id}>
            <div className="adm-req-main">
              <strong>{r.name}</strong> · {r.event_type}{r.location ? ` · ${r.location}` : ''}
              {r.package_name && <div className="adm-pkg">Package: <strong>{r.package_name}</strong>{r.package_price != null ? ` · ${money(r.package_price)} per day` : ''}</div>}
              <div className="adm-req-dates">
                {r.dates.map((d) => (
                  <span key={d} className={occupied.has(d) ? 'adm-chip taken' : 'adm-chip'}>
                    {d}{occupied.has(d) ? ' (already booked)' : ''}
                  </span>
                ))}
              </div>
              {r.notes && <p className="adm-note">“{r.notes}”</p>}
              <p className="adm-note">
                <a href={`tel:${r.phone}`}>{r.phone}</a> · <a href={waLink(r.phone)} target="_blank" rel="noreferrer">WhatsApp</a>
                {' · '}sent {new Date(r.created_at).toLocaleString()}
              </p>
            </div>
            <div className="adm-actions">
              <button className="adm-btn primary" onClick={() => onApprove(r)}>Approve</button>
              <button className="adm-btn" disabled={busy === r.id} onClick={() => decline(r)}>Decline</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}