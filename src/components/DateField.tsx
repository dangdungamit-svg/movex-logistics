import { useEffect, useRef, useState } from 'react';
import { isFullDate } from '@/lib/fullDates';

const MONTHS = [
  ['Tammikuu', 'Helmikuu', 'Maaliskuu', 'Huhtikuu', 'Toukokuu', 'Kesäkuu', 'Heinäkuu', 'Elokuu', 'Syyskuu', 'Lokakuu', 'Marraskuu', 'Joulukuu'],
  ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
];
const DAYS = [['ma', 'ti', 'ke', 'to', 'pe', 'la', 'su'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']];
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const show = (s: string) => s.split('-').reverse().map(Number).join('.');

/** The date button and its calendar. Past days and days marked full are grey and cannot be chosen. */
export default function DateField({ id, value, min, en, bad, onChange }: { bad?: boolean; id: string; value: string; min?: string; en: boolean; onChange: (v: string) => void }) {
  const i = en ? 1 : 0;
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<[number, number]>([2027, 0]);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const pressed = useRef(false);
  const [y, m] = view;

  useEffect(() => {
    if (!open) return;
    // On a phone, bring the whole calendar into view.
    root.current?.querySelector('.sb-cal')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const toggle = () => {
    const from = (value || min || '').split('-').map(Number);
    if (from.length === 3) setView([from[0], from[1] - 1]);
    setOpen((x) => !x);
  };
  const move = (n: number) => { const d = new Date(y, m + n, 1); setView([d.getFullYear(), d.getMonth()]); };
  const blanks = (new Date(y, m, 1).getDay() + 6) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  const first = !!min && iso(y, m, 1) <= min;

  return (
    <div className="sb-date" ref={root} onKeyDown={(e) => { if (e.key === 'Escape' && open) { setOpen(false); button.current?.focus(); } }}>
      <button type="button" id={id} ref={button} className={`sb-date-b${bad ? ' bad' : ''}`} aria-labelledby={`${id}-l ${id}`} aria-expanded={open}
        // With a mouse, open on press: leaving the address field can move this button before the click is finished.
        onPointerDown={(e) => { pressed.current = e.pointerType === 'mouse' && e.button === 0; if (pressed.current) toggle(); }}
        onClick={(e) => { if (pressed.current && e.detail > 0) pressed.current = false; else toggle(); }}>
        <span className={value ? '' : 'none'}>{value ? show(value) : en ? 'Choose' : 'Valitse'}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
      </button>
      {open && <div className="sb-cal" role="group" aria-label={en ? 'Calendar' : 'Kalenteri'}>
        <div className="sb-cal-h">
          <button type="button" disabled={first} aria-label={en ? 'Previous month' : 'Edellinen kuukausi'} onClick={() => move(-1)}>‹</button>
          <b aria-live="polite">{MONTHS[i][m]} {y}</b>
          <button type="button" aria-label={en ? 'Next month' : 'Seuraava kuukausi'} onClick={() => move(1)}>›</button>
        </div>
        <div className="sb-cal-g">
          {DAYS[i].map((d) => <small key={d} aria-hidden="true">{d}</small>)}
          {Array.from({ length: count }, (_, n) => {
            const day = iso(y, m, n + 1), full = isFullDate(day);
            return (
              <button type="button" key={day} disabled={full || (!!min && day < min)} className={`${full ? 'full' : ''}${day === value ? ' on' : ''}`} aria-pressed={day === value}
                style={n === 0 ? { gridColumnStart: blanks + 1 } : undefined}
                aria-label={`${show(day)}${full ? (en ? ', not available' : ', ei varattavissa') : ''}`}
                onClick={() => { onChange(day); setOpen(false); button.current?.focus(); }}>{n + 1}</button>
            );
          })}
        </div>
      </div>}
    </div>
  );
}
