import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, todayISO, type SetLog } from '../db';
import { useTraining, WEEKDAYS, WEEKDAYS_ES, dayTitle, weekdayIdx, type Exercise } from '../planData';

const range = (a: number[]) => (a.length > 1 && a[0] !== a[1] ? `${a[0]}–${a[1]}` : String(a[0]));

export default function Train() {
  const plan = useTraining();
  const today = todayISO();
  const [idx, setIdx] = useState(weekdayIdx(new Date()));
  const [timer, setTimer] = useState<{ end: number; total: number } | null>(null);
  const todaySets = useLiveQuery(() => db.rec_sets.where('fecha').equals(today).toArray(), [today]) ?? [];

  if (plan === undefined) return null;
  if (!plan)
    return (
      <>
        <p className="kicker">TRAIN</p>
        <h1 className="title">Mi <em>entreno</em></h1>
        <p className="empty">Aún no hay rutina cargada. Ve a Ajustes → Importar JSON y elige TRAINING_PLAN de ChatGPT.</p>
      </>
    );

  const day = plan.week[WEEKDAYS[idx]];
  const isToday = idx === weekdayIdx(new Date());

  return (
    <>
      <p className="kicker">TRAIN · {WEEKDAYS_ES[idx]}{isToday ? ' · hoy' : ''}</p>
      <h1 className="title">{(() => { const w = dayTitle(day).split(' '); return w.length > 1 ? <>{w.slice(0, -1).join(' ')} <em>{w[w.length - 1]}</em></> : <em>{w[0]}</em>; })()}</h1>
      <p className="subtitle">{[day?.gym, day?.duration_min && `${day.duration_min} min`].filter(Boolean).join(' · ') || ' '}</p>

      <div className="chips" role="tablist" aria-label="Día de la semana">
        {WEEKDAYS_ES.map((d, i) => (
          <button key={d} role="tab" aria-selected={i === idx} onClick={() => setIdx(i)} data-rest={!!plan.week[WEEKDAYS[i]]?.rest}>
            {d.slice(0, 1) === 'M' && d[1] === 'i' ? 'X' : d[0]}
          </button>
        ))}
      </div>

      {plan.adaptations?.length ? (
        <details className="card">
          <summary className="label" style={{ cursor: 'pointer' }}>Adaptaciones hombro y lumbar</summary>
          {plan.adaptations.map((a) => <p key={a} className="small" style={{ marginBottom: 0 }}>{a}</p>)}
        </details>
      ) : null}

      {plan.status?.includes('pending') && (
        <p className="empty small">Plan inicial pendiente de vídeos y de revisión profesional.</p>
      )}

      {day?.rest && <section className="card"><h2>Descanso</h2><p className="muted" style={{ marginBottom: 0 }}>Recuperar también es entrenar.</p></section>}

      {day?.activities && (
        <section className="card">
          <p className="label">{day.optional ? 'Opcional' : 'Actividades'}</p>
          {day.activities.map((a) => {
            const done = todaySets.find((s) => s.ejercicio === a.name);
            return (
              <div key={a.name} className="row spread" style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                <span>{a.name} · {a.minutes} min</span>
                {isToday && (done
                  ? <button className="btn ghost sm" onClick={() => done.id && db.rec_sets.delete(done.id)}>✓ Hecho</button>
                  : <button className="btn sm" onClick={() => db.rec_sets.add({ fecha: today, ejercicio: a.name, serie: 1, kg: null, reps: null, rir: null, dolor: null, notas: `${a.minutes} min`, ts: Date.now() })}>Marcar</button>)}
              </div>
            );
          })}
        </section>
      )}

      {day?.exercises?.map((ex) => (
        <ExerciseCard key={ex.name} ex={ex} canLog={isToday} today={today} sets={todaySets.filter((s) => s.ejercicio === ex.name)}
          onRest={(sec) => setTimer({ end: Date.now() + sec * 1000, total: sec })} />
      ))}

      {!isToday && day?.exercises && <p className="muted small">Solo se registran series en el día de hoy. Si cambias el orden de la semana, abre el día que vas a entrenar hoy: se guardará con la fecha de hoy.</p>}
      {!isToday && day?.exercises && <button className="btn ghost block" onClick={() => setIdx(weekdayIdx(new Date()))}>Volver a hoy</button>}

      {timer && <RestTimer t={timer} onClose={() => setTimer(null)} onAdd={(s) => setTimer({ end: timer.end + s * 1000, total: timer.total + s })} />}
    </>
  );
}

function ExerciseCard({ ex, canLog, today, sets, onRest }: {
  ex: Exercise; canLog: boolean; today: string; sets: SetLog[]; onRest: (s: number) => void;
}) {
  const last = useLiveQuery(async () => {
    const prev = await db.rec_sets.where('[ejercicio+fecha]').between([ex.name, ''], [ex.name, today], true, false).toArray();
    if (!prev.length) return null;
    const lastDate = prev.reduce((a, b) => (b.fecha > a ? b.fecha : a), '');
    return { fecha: lastDate, sets: prev.filter((p) => p.fecha === lastDate).sort((a, b) => a.serie - b.serie) };
  }, [ex.name, today]);
  const done = [...sets].sort((a, b) => a.serie - b.serie);
  const next = done.length + 1;
  const ref = last?.sets[next - 1] ?? last?.sets[last.sets.length - 1];
  const [kg, setKg] = useState('');
  const [reps, setReps] = useState('');
  const [rir, setRir] = useState('');
  const [dolor, setDolor] = useState('');

  useEffect(() => {
    setKg(ref?.kg != null ? String(ref.kg) : '');
    setReps(String(ref?.reps ?? ex.reps));
  }, [ref?.kg, ref?.reps, ex.reps, next]);

  const num = (v: string) => (v.trim() === '' ? null : Number(v.replace(',', '.')));
  const save = async () => {
    await db.rec_sets.add({ fecha: today, ejercicio: ex.name, serie: next, kg: num(kg), reps: num(reps), rir: num(rir), dolor: num(dolor), notas: '', ts: Date.now() });
    setRir(''); setDolor('');
    if (next < ex.sets) onRest(ex.rest_seconds[0]);
  };

  return (
    <section className="card">
      <div className="row spread">
        <h2 style={{ fontSize: 20 }}>{ex.name}</h2>
        {done.length >= ex.sets && <span className="pill">✓</span>}
      </div>
      <p className="muted small" style={{ margin: '2px 0 8px' }}>
        {ex.sets} × {ex.reps} · descanso {range(ex.rest_seconds)} s · RIR {range(ex.rir)}
      </p>
      <Media url={ex.media_url} status={ex.media_status} name={ex.name} />
      {last && (
        <p className="small muted" style={{ margin: '0 0 10px' }}>
          Última vez ({new Date(last.fecha + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}): {last.sets.map((s) => `${s.kg ?? '—'} kg×${s.reps ?? '—'}`).join(' · ')}
        </p>
      )}
      {done.map((s) => (
        <div key={s.id} className="row spread small set-done">
          <span>Serie {s.serie}</span>
          <span>{s.kg ?? '—'} kg × {s.reps ?? '—'}{s.rir != null ? ` · RIR ${s.rir}` : ''}{s.dolor ? ` · molestia ${s.dolor}/10` : ''}</span>
          {canLog && <button aria-label={`Borrar serie ${s.serie}`} onClick={() => s.id && confirm('¿Borrar esta serie?') && db.rec_sets.delete(s.id)}>✕</button>}
        </div>
      ))}
      {canLog && next <= ex.sets + 2 && (
        <div className="set-form">
          <span className="small"><b>S{next}</b></span>
          <label><input inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)} aria-label="Peso en kg" placeholder="kg" /><i>kg</i></label>
          <label><input inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} aria-label="Repeticiones" /><i>reps</i></label>
          <label><input inputMode="numeric" value={rir} onChange={(e) => setRir(e.target.value)} aria-label="RIR" placeholder="–" /><i>RIR</i></label>
          <label><input inputMode="numeric" value={dolor} onChange={(e) => setDolor(e.target.value)} aria-label="Molestia de 0 a 10" placeholder="0" /><i>dolor</i></label>
          <button className="btn sm" onClick={save} aria-label={`Guardar serie ${next}`}>✓</button>
        </div>
      )}
    </section>
  );
}

function RestTimer({ t, onClose, onAdd }: { t: { end: number; total: number }; onClose: () => void; onAdd: (s: number) => void }) {
  const [now, setNow] = useState(Date.now());
  const beeped = useRef(false);
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(i); }, []);
  const left = Math.max(0, Math.ceil((t.end - now) / 1000));
  useEffect(() => {
    if (left === 0 && !beeped.current) {
      beeped.current = true;
      navigator.vibrate?.(300);
      try {
        const ctx = new AudioContext(); const o = ctx.createOscillator(); o.frequency.value = 880;
        o.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.25);
      } catch { /* sin audio */ }
    }
  }, [left]);
  return (
    <div className="timer" role="timer" aria-live="polite">
      <div className="timer-bar" style={{ width: `${(left / t.total) * 100}%` }} />
      <span>{left > 0 ? 'Descanso' : '¡A por la siguiente!'}</span>
      <strong>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</strong>
      <button onClick={() => onAdd(30)}>+30 s</button>
      <button onClick={onClose} aria-label="Cerrar temporizador">✕</button>
    </div>
  );
}

/** YouTube → reproductor oficial (youtube-nocookie) bajo demanda + enlace externo de respaldo.
 *  Otras fuentes (páginas HTML) → se abren fuera con "Ver técnica"; nunca se cargan como vídeo. */
function ytId(url: string) {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/);
  return m?.[1] ?? null;
}
function Media({ url, status, name }: { url: string | null; status?: string; name: string }) {
  const [open, setOpen] = useState(false);
  if (!url) return <p className="small muted" style={{ margin: '0 0 10px' }}>🎬 Vídeo pendiente de verificación</p>;
  const id = ytId(url);
  const host = new URL(url).hostname.replace(/^www\./, '');
  return (
    <div style={{ margin: '0 0 10px' }}>
      <div className="row wrap" style={{ gap: 8 }}>
        {id ? (
          <button className="btn ghost sm" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Ocultar vídeo' : '▶ Ver técnica'}</button>
        ) : (
          <a className="btn ghost sm" href={url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>Ver técnica ↗</a>
        )}
        <span className="small muted">{id ? 'YouTube' : host}{status?.includes('pending') ? ' · por probar' : ''}</span>
      </div>
      {id && open && (
        <>
          <div className="video">
            <iframe src={`https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0`} title={`Técnica: ${name}`} loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          </div>
          <a className="small" href={url} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>¿No se reproduce? Abrir en YouTube ↗</a>
        </>
      )}
    </div>
  );
}
