import { useEffect, useRef, useState } from 'react';
import { exactPlace, loadPlaces, placesReady, searchPlaces, type Place } from '@/lib/places';

export default function PlaceInput({ id, label, value, place, onText, onPick, text, bad }: {
  id: string; label: string; value: string; place: Place | null; bad?: boolean;
  onText: (v: string) => void; onPick: (p: Place) => void;
  text: { placeholder: string; none: string };
}) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [ready, setReady] = useState(placesReady);
  const box = useRef<HTMLDivElement>(null);
  const load = () => { if (!ready) loadPlaces().then(() => setReady(true)).catch(() => undefined); };
  const list = open && ready && !place ? searchPlaces(value) : [];
  const none = open && ready && !place && value.trim().length > 1 && !list.length;
  const pick = (p: Place) => { onPick(p); setOpen(false); };

  useEffect(() => { box.current?.querySelector(`#${id}-o${at}`)?.scrollIntoView({ block: 'nearest' }); }, [at, id]);

  return (
    <div className="mx-f pl" ref={box}>
      <label htmlFor={id}>{label}</label>
      <input id={id} value={value} placeholder={text.placeholder} autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="words" maxLength={80}
        role="combobox" aria-expanded={list.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list" aria-invalid={bad || undefined}
        aria-activedescendant={list.length ? `${id}-o${at}` : undefined}
        onFocus={(e) => { load(); setOpen(true); e.target.select(); }}
        onChange={(e) => { load(); onText(e.target.value); setOpen(true); setAt(0); }}
        onBlur={() => { setOpen(false); const p = place ?? exactPlace(value); if (p && !place) onPick(p); }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
          if (!list.length) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); setAt((at + 1) % list.length); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setAt((at - 1 + list.length) % list.length); }
          if (e.key === 'Enter') { e.preventDefault(); pick(list[at] ?? list[0]); }
        }} />
      {list.length > 0 && <ul className="pl-list" role="listbox" id={`${id}-list`} aria-label={label}>
        {list.map((r, n) => <li key={r.label} id={`${id}-o${n}`} role="option" aria-selected={n === at} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(r)}>{r.name}{r.name !== r.city && <small>{r.city}</small>}</li>)}
      </ul>}
      {none && <p className="pl-list pl-none" role="status">{text.none}</p>}
    </div>
  );
}
