import { useLiveQuery } from 'dexie-react-hooks';
import { db, todayISO } from '../db';
import { usePerfil } from '../plan';
import type { ModuleId } from '../modules';

// Separador de miles siempre (es-ES no agrupa 4 cifras por defecto)
const fmt = { format: (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') };

function greeting(h: number) {
  if (h < 13) return 'Buenos días';
  if (h < 21) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function Home({ go }: { go: (id: ModuleId) => void }) {
  const now = new Date();
  const today = todayISO(now);
  const water = useLiveQuery(() => db.rec_water.where('fecha').equals(today).toArray(), [today]);
  const care = useLiveQuery(() => db.rec_care.get(today), [today]);
  const totalMl = (water ?? []).reduce((a, w) => a + w.ml, 0);
  const dayIdx = (now.getDay() + 6) % 7; // 0 = lunes
  const perfil = usePerfil();
  const T = perfil?.objetivos;
  const train = perfil?.semana?.[dayIdx];

  const addWater = () => db.rec_water.add({ fecha: today, ml: 250, ts: Date.now() });
  const undoWater = async () => {
    const last = (water ?? []).sort((a, b) => b.ts - a.ts)[0];
    if (last?.id) await db.rec_water.delete(last.id);
  };

  const dateStr = now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <header className="brand">
        <div className="logo">F1RST<span>.</span></div>
        <button className="icon-btn" aria-label="Ajustes" onClick={() => go('settings')}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="12" r="3" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" /></svg>
        </button>
      </header>

      <p className="kicker">{dateStr}</p>
      <h1 className="title">{greeting(now.getHours())}{perfil?.nombre ? <>, <em>{perfil.nombre}</em></> : ''}</h1>
      <p className="subtitle">Soy mi prioridad.</p>

      {/* Energía del día */}
      <section className="card" aria-labelledby="h-energia">
        <p className="label" id="h-energia">Energía del día</p>
        <div className="row spread">
          <div>
            <span className="big-num">—</span>
            <span className="unit">{T ? `/ ${fmt.format(T.kcal)} kcal` : 'kcal'}</span>
          </div>
        </div>
        <div className="grid-2" style={{ marginTop: 14, gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
          {[
            ['Prot.', T?.proteina],
            ['Carb.', T?.carbohidratos],
            ['Grasa', T?.grasas],
            ['Fibra', T?.fibra],
          ].map(([k, v]) => (
            <div key={k as string} className="small">
              <div className="muted">{k}</div>
              <strong style={{ whiteSpace: 'nowrap' }}>{v != null ? `— / ${v} g` : '—'}</strong>
            </div>
          ))}
        </div>
        <p className="empty" style={{ marginTop: 14 }}>
          {T ? 'El consumo aparecerá cuando se cargue el menú aprobado (Fase B).' : 'Carga tu plan personal en Ajustes para ver tus objetivos.'}
        </p>
      </section>

      <div className="grid-2" style={{ marginBottom: 14 }}>
        <section className="card" aria-labelledby="h-train">
          <p className="label" id="h-train">Entreno de hoy</p>
          <h2>{train?.nombre ?? '—'}</h2>
          <button className="btn ghost" style={{ marginTop: 10, minHeight: 40, padding: '0 14px', fontSize: 14 }} onClick={() => go('train')}>
            Ver TRAIN
          </button>
        </section>
        <section className="card" aria-labelledby="h-meal">
          <p className="label" id="h-meal">Próxima comida</p>
          <p className="muted small" style={{ margin: 0 }}>Sin menú cargado todavía.</p>
        </section>
      </div>

      {/* Hidratación */}
      <section className="card" aria-labelledby="h-agua">
        <p className="label" id="h-agua">Hidratación</p>
        <div>
          <span className="big-num">{fmt.format(totalMl)}</span>
          <span className="unit">ml · {(water ?? []).length} vasos</span>
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn" onClick={addWater}>+ 250 ml</button>
          <button className="btn ghost" onClick={undoWater} disabled={!water?.length}>Deshacer</button>
        </div>
      </section>

      {/* Autocuidado */}
      <section className="card" aria-labelledby="h-care">
        <p className="label" id="h-care">Autocuidado</p>
        <p style={{ margin: '0 0 12px' }}>
          {care ? 'Ya tienes tu registro de hoy. Puedes revisarlo cuando quieras.' : '¿Cómo te sientes hoy? Dedícate un minuto.'}
        </p>
        <button className="btn block" onClick={() => go('care')}>
          {care ? 'Ver mi registro' : 'Abrir CARE'}
        </button>
      </section>
    </>
  );
}
