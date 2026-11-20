import { useEffect, useRef, useState } from 'react';

// Location box with suggestions while you type.
// Uses Photon (free search service built on OpenStreetMap data, no key needed).
// If the service can't be reached, people can still type any text.
const BIAS = { lat: 9.03, lon: 38.74 }; // suggestions are ranked closer to Addis Ababa first

const labelOf = (p) =>
  [...new Set([p.name || p.street, p.district, p.city, p.state, p.country].filter(Boolean))].join(', ');

export default function LocationInput({ value, onChange }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const box = useRef(null);
  const skip = useRef(false); // don't search again right after picking a suggestion

  useEffect(() => {
    if (skip.current) { skip.current = false; return; }
    const q = value.trim();
    if (q.length < 3) { setItems([]); return; }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lat=${BIAS.lat}&lon=${BIAS.lon}`;
        const res = await fetch(url, { signal: ctl.signal });
        const json = await res.json();
        setItems([...new Set((json.features || []).map((f) => labelOf(f.properties)).filter(Boolean))]);
        setHi(-1);
        setOpen(true);
      } catch {
        /* offline, blocked or cancelled: typing freely still works */
      }
    }, 350);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [value]);

  useEffect(() => {
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const pick = (text) => {
    skip.current = true;
    onChange(text);
    setOpen(false);
    setItems([]);
  };

  const onKeyDown = (e) => {
    if (!open || items.length === 0) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => (h + 1) % items.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => (h <= 0 ? items.length - 1 : h - 1)); }
    else if (e.key === 'Enter' && hi >= 0) { e.preventDefault(); pick(items[hi]); }
    else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <div className="loc" ref={box}>
      <label>Location
        <input
          value={value}
          onChange={(e) => { onChange(e.target.value); setOpen(true); }}
          onKeyDown={onKeyDown}
          placeholder="City / venue"
          autoComplete="off"
          role="combobox"
          aria-expanded={open && items.length > 0}
        />
      </label>
      {open && items.length > 0 && (
        <ul className="loc-list" role="listbox">
          {items.map((it, i) => (
            <li key={it} role="option" aria-selected={i === hi} className={i === hi ? 'on' : ''}
                onMouseDown={(e) => { e.preventDefault(); pick(it); }}>
              {it}
            </li>
          ))}
          <li className="loc-attr" role="presentation">© OpenStreetMap contributors</li>
        </ul>
      )}
    </div>
  );
}