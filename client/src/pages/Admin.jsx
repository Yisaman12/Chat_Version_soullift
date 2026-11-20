import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import config from '../config.js';
import AdminCalendar from '../components/admin/AdminCalendar.jsx';
import BookingEditor from '../components/admin/BookingEditor.jsx';
import Stats from '../components/admin/Stats.jsx';
import Requests from '../components/admin/Requests.jsx';
import { money, toCsv } from '../components/admin/stats.js';
import '../admin.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      setErr('Wrong email or password.');
    } else {
      // Use a dedicated dashboard URL after successful sign-in.
      window.location.replace('/admin');
    }
  };

  return (
    <div className="adm-login">
      <form className="adm-card" onSubmit={submit}>
        <h2>{config.bandName} · Admin</h2>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {err && <p className="adm-error">{err}</p>}
        <button className="adm-btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a className="adm-link" href="/">← Back to website</a>
      </form>
    </div>
  );
}

function Dashboard({ email }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [selected, setSelected] = useState([]);
  const [editing, setEditing] = useState(null);
  const [requests, setRequests] = useState([]);
  const [request, setRequest] = useState(null); // the request being approved
  const [access, setAccess] = useState('checking'); // checking | ok | error

  // Only emails listed in the database function is_admin() may enter.
  useEffect(() => {
    supabase.rpc('is_admin').then(async ({ data, error }) => {
      if (error) { setErr(error.message); setAccess('error'); return; }
      if (data !== true) {
        await supabase.auth.signOut();
        window.alert('This account is not an admin.');
        window.location.replace('/'); // send non-admin accounts back to the public website
        return;
      }
      setAccess('ok');
    });
  }, []);

  const load = useCallback(async () => {
    const [b, r] = await Promise.all([
      supabase.from('bookings').select('*').order('event_date', { ascending: true }),
      supabase.from('booking_requests').select('*').eq('status', 'new').order('created_at', { ascending: false }),
    ]);
    if (b.error) setErr(b.error.message); else { setRows(b.data); setErr(''); }
    if (r.error) setErr((e) => e || `Requests: ${r.error.message} (did you run supabase-update-2.sql?)`); else setRequests(r.data);
    setLoading(false);
  }, []);
  useEffect(() => { if (access === 'ok') load(); }, [access, load]);

  const toggleDate = (k) => {
    setEditing(null);
    setSelected((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k].sort()));
  };
  const openBooking = (r) => { setSelected([]); setRequest(null); setEditing(r); };
  const done = () => { setSelected([]); setEditing(null); setRequest(null); load(); };
  const approve = (r) => {
    setEditing(null); setRequest(r); setSelected([...r.dates].sort());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const occupied = new Set(rows.filter((r) => r.status === 'confirmed').map((r) => r.event_date));

  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = `bookings-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  if (access === 'checking') return <p style={{ padding: '2rem' }}>Checking access…</p>;
  if (access === 'error') {
    return (
      <div className="adm-login"><div className="adm-card">
        <h2>Setup problem</h2>
        <p className="adm-error">{err}</p>
        <p>Run the file <code>sql/supabase-update-1.sql</code> in the Supabase SQL Editor, then refresh.</p>
        <a className="adm-link" href="/">← Back to website</a>
      </div></div>
    );
  }

  return (
    <div className="adm">
      <header className="adm-top">
        <strong>{config.bandName} · Admin</strong>
        <div className="adm-top-actions">
          <span className="adm-muted">{email}</span>
          <button className="adm-btn" onClick={exportCsv}>Export CSV</button>
          <button className="adm-btn" onClick={async () => { await supabase.auth.signOut(); window.location.replace('/admin/login'); }}>Sign out</button>
          <a className="adm-btn" href="/">Website</a>
        </div>
      </header>

      {err && <p className="adm-error">Could not load bookings: {err}</p>}
      {loading ? <p className="adm-note">Loading…</p> : (
        <>
          <Requests requests={requests} occupied={occupied} onApprove={approve} onChanged={load} />

          <section className="adm-card">
            <h2>Calendar</h2>
            <div className="adm-cal-wrap">
              <AdminCalendar rows={rows} requests={requests} selected={selected} editingId={editing?.id} onToggle={toggleDate} onOpen={openBooking} />
              <BookingEditor key={editing?.id || (request ? `req-${request.id}` : selected.join(','))} dates={selected} editing={editing} prefill={request} onDone={done}
                             onClose={() => { setEditing(null); setSelected([]); setRequest(null); }} />
            </div>
          </section>

          <Stats rows={rows} />

          <section className="adm-card">
            <h2>All bookings</h2>
            {rows.length === 0 ? <p className="adm-note">No bookings yet.</p> : (
              <div className="adm-scroll">
                <table className="adm-table">
                  <thead><tr><th>Date</th><th>Client</th><th>Type</th><th>Location</th><th>Price</th><th>Deposit</th><th>Status</th><th /></tr></thead>
                  <tbody>
                    {[...rows].sort((a, b) => b.event_date.localeCompare(a.event_date)).map((r) => (
                      <tr key={r.id} className={r.status === 'cancelled' ? 'adm-cancelled' : ''}>
                        <td>{r.event_date}</td><td>{r.client_name}</td><td>{r.event_type}</td><td>{r.location}</td>
                        <td>{money(r.price)}</td><td>{money(r.deposit)}</td><td>{r.status}</td>
                        <td><button className="adm-link" onClick={() => { openBooking(r); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default function Admin() {
  const [session, setSession] = useState(undefined); // undefined = still checking

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session && window.location.pathname === '/admin/login') {
      window.history.replaceState({}, '', '/admin');
    }
  }, [session]);

  if (!supabase) {
    return (
      <div className="adm-login"><div className="adm-card">
        <h2>Supabase is not set up yet</h2>
        <p>Create the file <code>client/.env</code> with your Supabase URL and anon key, then restart the site.</p>
        <a className="adm-link" href="/">← Back to website</a>
      </div></div>
    );
  }
  if (session === undefined) return <p style={{ padding: '2rem' }}>Loading…</p>;
  return session ? <Dashboard email={session.user.email} /> : <Login />;
}