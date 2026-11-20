import { useState } from 'react';
import { supabase } from '../../supabase.js';
import { EVENT_TYPES, CURRENCY } from './stats.js';

// Adds a booking for the selected days, or edits / cancels an existing one.
export default function BookingEditor({ dates, editing, prefill, onDone, onClose }) {
  const [f, setF] = useState({
    event_date: editing?.event_date || '',
    client_name: editing?.client_name || prefill?.name || '',
    event_type: editing?.event_type || prefill?.event_type || 'Wedding',
    location: editing?.location || prefill?.location || '',
    price: editing?.price ?? prefill?.package_price ?? '',
    deposit: editing?.deposit ?? '',
    notes: editing?.notes || (prefill ? `Phone: ${prefill.phone}${prefill.package_name ? `\nPackage: ${prefill.package_name}` : ''}${prefill.notes ? `\n${prefill.notes}` : ''}` : ''),
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (!editing && dates.length === 0 && !prefill) {
    return (
      <div className="adm-hint">
        <strong>Add a booking</strong>
        <p>Tap one or more <em>free</em> days on the calendar. To change or cancel a booking, tap an <em>occupied</em> day.</p>
      </div>
    );
  }

  const fields = () => ({
    client_name: f.client_name.trim(),
    event_type: f.event_type,
    location: f.location.trim(),
    price: Number(f.price || 0),
    deposit: Number(f.deposit || 0),
    notes: f.notes.trim(),
  });

  const run = async (fn) => {
    setBusy(true); setErr('');
    const { error } = await fn();
    setBusy(false);
    if (error) {
      setErr(error.code === '23505' ? 'That day is already booked by another confirmed booking.' : error.message);
      return;
    }
    onDone();
  };

  const save = (e) => {
    e.preventDefault();
    if (!f.client_name.trim()) { setErr('Please enter the client name.'); return; }
    if (editing) {
      if (!f.event_date) { setErr('Please choose a date.'); return; }
      run(() => supabase.from('bookings').update({ ...fields(), event_date: f.event_date }).eq('id', editing.id));
    } else {
      run(async () => {
        const res = await supabase.from('bookings').insert(dates.map((d) => ({ ...fields(), event_date: d, status: 'confirmed' })));
        if (!res.error && prefill) await supabase.from('booking_requests').update({ status: 'approved' }).eq('id', prefill.id);
        return res;
      });
    }
  };

  const setStatus = (status) => run(() => supabase.from('bookings').update({ status }).eq('id', editing.id));
  const remove = () => {
    if (window.confirm('Delete this booking permanently? (Cancel is usually better, it keeps your statistics.)'))
      run(() => supabase.from('bookings').delete().eq('id', editing.id));
  };

  return (
    <form className="adm-form" onSubmit={save}>
      <div className="adm-row">
        <h3>{editing ? 'Edit booking' : `New booking (${dates.length} day${dates.length > 1 ? 's' : ''})`}</h3>
        <button type="button" className="adm-link" onClick={onClose}>Close</button>
      </div>
      {prefill && !editing && <p className="adm-from">From a website request by {prefill.name}. Add the price, then Save to confirm the booking.</p>}
      {!editing && <p className="adm-note">{dates.length ? dates.join(', ') : 'Tap days on the calendar to choose the dates.'}</p>}
      {editing && editing.status === 'cancelled' && <p className="adm-warn">This booking is cancelled, so its day is free for others.</p>}

      <label>Client name<input value={f.client_name} onChange={set('client_name')} required /></label>
      {editing && <label>Date<input type="date" value={f.event_date} onChange={set('event_date')} /></label>}
      <label>Event type
        <select value={f.event_type} onChange={set('event_type')}>
          {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label>Location<input value={f.location} onChange={set('location')} /></label>
      <div className="adm-two-sm">
        <label>Price per day ({CURRENCY})<input type="number" min="0" step="any" value={f.price} onChange={set('price')} /></label>
        <label>Deposit paid ({CURRENCY})<input type="number" min="0" step="any" value={f.deposit} onChange={set('deposit')} /></label>
      </div>
      <label>Notes<textarea rows="2" value={f.notes} onChange={set('notes')} /></label>

      {err && <p className="adm-error">{err}</p>}
      <div className="adm-actions">
        <button className="adm-btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        {editing && editing.status === 'confirmed' && (
          <button type="button" className="adm-btn" disabled={busy} onClick={() => setStatus('cancelled')}>Cancel booking</button>
        )}
        {editing && editing.status === 'cancelled' && (
          <button type="button" className="adm-btn" disabled={busy} onClick={() => setStatus('confirmed')}>Restore booking</button>
        )}
        {editing && <button type="button" className="adm-btn danger" disabled={busy} onClick={remove}>Delete</button>}
      </div>
    </form>
  );
}