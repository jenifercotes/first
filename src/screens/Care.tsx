import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, todayISO, type CareEntry } from '../db';

type Field = 'energia' | 'hambre' | 'sueno' | 'lumbar' | 'hombro';

const SCALES: { key: Field; label: string; min: number; max: number; hint: string }[] = [
  { key: 'energia', label: 'Energía', min: 1, max: 5, hint: '1 muy baja · 5 muy alta' },
  { key: 'hambre', label: 'Hambre', min: 1, max: 5, hint: '1 nada · 5 mucha' },
  { key: 'sueno', label: 'Calidad del sueño', min: 1, max: 5, hint: '1 muy mala · 5 excelente' },
  { key: 'lumbar', label: 'Molestias lumbares', min: 0, max: 10, hint: '0 ninguna · 10 máxima' },
  { key: 'hombro', label: 'Molestias de hombro', min: 0, max: 10, hint: '0 ninguna · 10 máxima' },
];

const empty = (fecha: string): CareEntry => ({
  fecha, energia: null, hambre: null, sueno: null, lumbar: null, hombro: null, notas: '', actualizado: 0,
});

export default function Care() {
  const fecha = todayISO();
  const stored = useLiveQuery(() => db.rec_care.get(fecha), [fecha]);
  const [entry, setEntry] = useState<CareEntry>(empty(fecha));
  const [saved, setSaved] = useState(false);
  const loaded = useRef(false);
  const history = useLiveQuery(() => db.rec_care.orderBy('fecha').reverse().limit(8).toArray(), []);

  useEffect(() => {
    if (stored !== undefined && !loaded.current) {
      loaded.current = true;
      if (stored) setEntry(stored);
    }
  }, [stored]);

  // Guardado automático
  const save = async (next: CareEntry) => {
    setEntry(next);
    await db.rec_care.put({ ...next, actualizado: Date.now() });
    setSaved(true);
    setTimeout(() => setSaved(false), 1400);
  };

  const notesTimer = useRef<number | undefined>(undefined);
  const onNotes = (notas: string) => {
    const next = { ...entry, notas };
    setEntry(next);
    clearTimeout(notesTimer.current);
    notesTimer.current = window.setTimeout(() => save(next), 600);
  };

  return (
    <>
      <p className="kicker">CARE · Diario personal</p>
      <h1 className="title">Cómo me <em>siento</em></h1>
      <p className="subtitle">Un registro honesto, sin juicios. Se guarda solo.</p>

      {SCALES.map((sc) => (
        <section className="card" key={sc.key}>
          <div className="row spread">
            <p className="label" style={{ margin: 0 }}>{sc.label}</p>
            {entry[sc.key] !== null && (
              <button className="small" style={{ background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => save({ ...entry, [sc.key]: null })}>
                Borrar
              </button>
            )}
          </div>
          <div className="scale" role="group" aria-label={sc.label}>
            {Array.from({ length: sc.max - sc.min + 1 }, (_, i) => sc.min + i).map((n) => (
              <button key={n} aria-pressed={entry[sc.key] === n} onClick={() => save({ ...entry, [sc.key]: n })}>
                {n}
              </button>
            ))}
          </div>
          <p className="muted small" style={{ margin: '8px 0 0' }}>{sc.hint}</p>
        </section>
      ))}

      <section className="card">
        <label className="label" htmlFor="notas" style={{ display: 'block' }}>Notas personales</label>
        <textarea id="notas" value={entry.notas} onChange={(e) => onNotes(e.target.value)}
          placeholder="Lo que quieras recordar de hoy…" />
      </section>

      <p className="muted small" aria-live="polite" style={{ minHeight: 22 }}>{saved ? 'Guardado ✓' : ''}</p>

      {history && history.filter((h) => h.fecha !== fecha).length > 0 && (
        <section className="card">
          <p className="label">Días anteriores</p>
          {history.filter((h) => h.fecha !== fecha).map((h) => (
            <div key={h.fecha} className="row spread small" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}>
              <span>{new Date(h.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              <span className="muted">
                E {h.energia ?? '—'} · S {h.sueno ?? '—'} · L {h.lumbar ?? '—'} · H {h.hombro ?? '—'}
              </span>
            </div>
          ))}
        </section>
      )}

      <p className="muted small">CARE no realiza diagnósticos. Si alguna molestia persiste o empeora, coméntalo con tu médico o fisioterapeuta.</p>
    </>
  );
}
