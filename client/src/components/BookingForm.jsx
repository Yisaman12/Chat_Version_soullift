import { useEffect, useState } from 'react';
import { buildLinks } from './ContactButtons.jsx';
import config from '../config.js';
import DatePicker from './DatePicker.jsx';
import LocationInput from './LocationInput.jsx';
import { supabase } from '../supabase.js';
import packages, { SHOW_PRICES, money } from '../packages.js';

const EMPTY = { name: '', phone: '', eventType: 'Wedding', pkg: '', dates: [], place: '', notes: '', website: '' };

// The visitor fills the form and presses "Send booking request".
// The request is saved in your database and shows up in the admin dashboard.
// The chat buttons below are an extra way to reach you.
export default function BookingForm() {
  const [f, setF] = useState(EMPTY);
  const [booked, setBooked] = useState([]);
  const [state, setState] = useState({ status: 'idle', error: '' }); // idle | sending | sent | error
  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.value });
    if (state.status === 'error') setState({ status: 'idle', error: '' }); // clear old error message
  };

  useEffect(() => {
    if (!supabase) return;
    supabase.rpc('get_booked_dates').then(({ data, error }) => {
      if (error || !Array.isArray(data)) return;
      setBooked(data.map((x) => (typeof x === 'string' ? x : Object.values(x)[0])));
    });
  }, []);

  const chosen = packages.find((p) => p.id === f.pkg);

  const message =
    `Hello ${config.bandName}! I'd like to book you.\n` +
    `Name: ${f.name || '-'}\n` +
    `Phone: ${f.phone || '-'}\n` +
    `Event: ${f.eventType}\n` +
    (chosen ? `Package: ${chosen.name}${SHOW_PRICES ? ` (${money(chosen.price)} per day)` : ''}\n` : '') +
    `Date(s): ${f.dates.length ? f.dates.join(', ') : '-'}\n` +
    `Location: ${f.place || '-'}\n` +
    (f.notes ? `Details: ${f.notes}` : '');

  const links = buildLinks(message);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      alert('Message copied! Paste it in Telegram or Instagram.');
    } catch {
      alert('Could not copy automatically — please select the text below.');
    }
  };

  const send = async (e) => {
    e.preventDefault();
    if (f.website) return; // hidden spam-trap field, real people never fill it
    if (!f.name.trim() || !f.phone.trim()) { setState({ status: 'error', error: 'Please enter your name and phone number.' }); return; }
    if (packages.length > 0 && !chosen) { setState({ status: 'error', error: 'Please choose a package.' }); return; }
    if (f.dates.length === 0) { setState({ status: 'error', error: 'Please pick at least one date in the calendar.' }); return; }
    setState({ status: 'sending', error: '' });
    const { error } = await supabase.from('booking_requests').insert({
      name: f.name.trim(),
      phone: f.phone.trim(),
      event_type: f.eventType,
      location: f.place.trim() || null,
      dates: f.dates,
      notes: f.notes.trim() || null,
      package_name: chosen ? chosen.name : null,
      package_price: chosen ? chosen.price : null,
    });
    if (error) {
      console.error('Booking request failed:', error);
      setState({ status: 'error', error: `Sorry, the request could not be sent (${error.message}). Please try again in a moment.` });
      return;
    }
    setState({ status: 'sent', error: '' });
    setF(EMPTY);
  };

  if (state.status === 'sent') {
    return (
      <div className="booking">
        <div className="booking-ok">
          <h3>Thank you! Your request was sent ✅</h3>
          <p>We will contact you on the phone number you gave to confirm your date.</p>
          <button type="button" className="send-btn" onClick={() => setState({ status: 'idle', error: '' })}>Send another request</button>
        </div>
      </div>
    );
  }

  return (
    <form className="booking" onSubmit={send}>
      <div className="form-grid">
        <label>Your name<input value={f.name} onChange={set('name')} placeholder="Full name" required /></label>
        <label>Phone / WhatsApp<input type="tel" value={f.phone} onChange={set('phone')} placeholder="09XXXXXXXX" required /></label>
        <label>Event type
          <select value={f.eventType} onChange={set('eventType')}>
            <option>Wedding</option><option>Concert</option>
            <option>Corporate event</option><option>Birthday / Party</option><option>Other</option>
          </select>
        </label>
        <LocationInput value={f.place} onChange={(place) => setF((cur) => ({ ...cur, place }))} />
        {packages.length > 0 && (
          <div className="full date-field">
            <span>Choose a package</span>
            <div className="packages">
              {packages.map((p) => (
                <label key={p.id} className={f.pkg === p.id ? 'pkg on' : 'pkg'}>
                  <input type="radio" name="pkg" value={p.id} checked={f.pkg === p.id} onChange={set('pkg')} />
                  <strong>{p.name}</strong>
                  {SHOW_PRICES && <span className="pkg-price">{money(p.price)} <small>per day</small></span>}
                  {p.description && <span>{p.description}</span>}
                  {p.includes?.length > 0 && <ul>{p.includes.map((x) => <li key={x}>{x}</li>)}</ul>}
                </label>
              ))}
            </div>
          </div>
        )}
        <div className="full date-field">
          <span>Event date(s): tap one or more days</span>
          <DatePicker selected={f.dates} onChange={(dates) => setF({ ...f, dates })} booked={booked} />
        </div>
        <label className="full">Anything else?
          <textarea rows="3" value={f.notes} onChange={set('notes')} placeholder="Guests, hours, music style…" />
        </label>
        {/* spam trap: hidden from people */}
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set('website')} />
      </div>

      {supabase ? (
        <>
          {state.status === 'error' && <p className="booking-err">{state.error}</p>}
          <div className="send-row">
            <button className="send-btn" disabled={state.status === 'sending'}>
              {state.status === 'sending' ? 'Sending…' : 'Send booking request'}
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Only shown if the database keys (.env) are missing */}
          <p className="muted">Choose how you'd like to reach us, your details will be filled in for you:</p>
          <div className="contact-buttons">
            {links.map((l) => (
              <a key={l.key} className="contact-btn" style={{ '--c': l.color }}
                 href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
            ))}
            <button type="button" className="contact-btn" style={{ '--c': '#999' }} onClick={copy}>Copy message</button>
          </div>
        </>
      )}
    </form>
  );
}