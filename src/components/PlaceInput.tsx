import { useEffect, useRef, useState } from 'react';
import { codeNote, exactAddress, fullText, loadAddresses, numberIn, searchAddresses, type Address, type Hit } from '@/lib/addresses';

// One field for the whole address: type a street, choose it with its postal code and town, add the house number.
export default function PlaceInput({ id, label, value, place, onChange, text, bad }: {
  id: string; label: string; value: string; place: Address | null; bad?: boolean;
  onChange: (text: string, place: Address | null) => void;
  text: { placeholder: string; none: string; number: string };
}) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [loaded, setLoaded] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(value);
  latest.current = value;
  const load = (v: string) => { loadAddresses(v).catch(() => undefined).then(() => { if (latest.current === v) setLoaded(v); }); };
  const list = open && !place ? searchAddresses(value) : [];
  const none = open && !place && loaded === value && value.trim().length > 3 && !list.length && !exactAddress(value);
  const nr = place ? numberIn(place, value) : null;

  const pick = (h: Hit) => {
    setOpen(false);
    if (h.place.street && !/\d/.test(h.title.slice(h.place.street.length))) {
      // Leave the cursor where the house number goes.
      const v = `${h.place.street} `;
      onChange(v, h.place);
      requestAnimationFrame(() => { input.current?.focus(); input.current?.setSelectionRange(v.length, v.length); });
    } else onChange(h.text, h.place);
  };

  useEffect(() => { box.current?.querySelector(`#${id}-o${at}`)?.scrollIntoView({ block: 'nearest' }); }, [at, id]);

  return (
    <div className="mx-f pl" ref={box}>
      <label htmlFor={id}>{label}</label>
      <input ref={input} id={id} value={value} placeholder={text.placeholder} autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="words" maxLength={160}
        role="combobox" aria-expanded={list.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list" aria-invalid={bad || undefined} aria-describedby={`${id}-n`}
        aria-activedescendant={list.length ? `${id}-o${at}` : undefined}
        onFocus={() => {
          load(value); setOpen(true);
          // Coming back to a street without a number: put the cursor where the number goes.
          if (place?.street && nr === '') { const v = `${place.street} `; onChange(v, place); requestAnimationFrame(() => input.current?.setSelectionRange(v.length, v.length)); }
        }}
        onChange={(e) => {
          const v = e.target.value, keep = !!place && numberIn(place, v) !== null;
          onChange(v, keep ? place : null); setOpen(true); setAt(0);
          latest.current = v; load(v);
        }}
        onBlur={() => {
          setOpen(false);
          if (place) { if (nr !== null) onChange(fullText(place, nr), place); return; }
          const x = exactAddress(value); if (x) onChange(x.text, x.place);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
          if (!list.length) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); setAt((at + 1) % list.length); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setAt((at - 1 + list.length) % list.length); }
          if (e.key === 'Enter') { e.preventDefault(); pick(list[at] ?? list[0]); }
        }} />
      {list.length > 0 && <ul className="pl-list" role="listbox" id={`${id}-list`} aria-label={label}>
        {list.map((h, n) => <li key={`${h.title}|${h.note}|${n}`} id={`${id}-o${n}`} role="option" aria-selected={n === at} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(h)}><b>{h.title}</b>{h.note && <small>{h.note}</small>}</li>)}
      </ul>}
      {none && <p className="pl-list pl-none" role="status">{text.none}</p>}
      <p className="pl-ok" id={`${id}-n`} role="status">{place?.street && nr !== null && (nr ? `✓ ${codeNote(place, nr)}` : `${codeNote(place, '')} · ${text.number}`)}</p>
    </div>
  );
}
