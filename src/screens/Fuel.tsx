import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, todayISO, type MealLog } from '../db';
import RecipeImage from '../RecipeImage';
import {
  useNutrition, useSubs, useMeta, dayMeals, sumMacros, slotOptions, recipeLabels, isRobot,
  foodName, fmt0, fiberTarget, SLOTS, SLOT_ES, DIFF_ES, type Slot, type NutritionPlan, type Macros,
} from '../planData';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export default function Fuel() {
  const plan = useNutrition();
  const subs = useSubs();
  const favs = useMeta<string[]>('favoritos') ?? [];
  const today = todayISO();
  const firstPlanDay = plan?.days[0]?.date;
  const [sel, setSel] = useState<string | null>(null);
  const selected = sel ?? (plan?.days.some((d) => d.date === today) ? today : firstPlanDay ?? today);
  const [month, setMonth] = useState<string | null>(null); // AAAA-MM
  const curMonth = month ?? selected.slice(0, 7);
  const [open, setOpen] = useState<{ slot: Slot; recipeId: string | null } | null>(null);
  const logs = useLiveQuery(() => db.rec_meals.where('fecha').equals(selected).toArray(), [selected]) ?? [];
  const monthLogs = useLiveQuery(() => db.rec_meals.where('fecha').startsWith(curMonth).toArray(), [curMonth]) ?? [];
  const labels = useMemo(() => (plan ? recipeLabels(plan) : {}), [plan]);

  if (plan === undefined) return null;
  if (!plan)
    return (
      <>
        <p className="kicker">FUEL</p>
        <h1 className="title">Mi <em>menú</em></h1>
        <p className="empty">Aún no hay menú cargado. Ve a Ajustes → Importar JSON y elige el archivo NUTRITION de ChatGPT.</p>
      </>
    );

  const T = plan.targets;
  const dm = dayMeals(plan, subs, selected);
  const planned = dm ? sumMacros(SLOTS.filter((s) => dm.meals[s]).map((s) => plan.recipes[dm.meals[s]!].nutrition)) : null;
  const real = sumMacros(logs.map((l) => l.macros));
  const loggedSlot = (s: Slot) => logs.find((l) => l.slot === s);

  // Calendario
  const [y, m] = curMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const offset = (first.getDay() + 6) % 7;
  const nDays = new Date(y, m, 0).getDate();
  const planMonths = [...new Set(plan.days.map((d) => d.date.slice(0, 7)))];
  const shiftMonth = (k: number) => {
    const d = new Date(y, m - 1 + k, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const minM = planMonths[0] < today.slice(0, 7) ? planMonths[0] : today.slice(0, 7);
  const maxM = planMonths[planMonths.length - 1];

  return (
    <>
      <p className="kicker">FUEL · {plan.status?.includes('draft') ? 'Borrador estimado' : 'Plan'}</p>
      <h1 className="title">Mi <em>menú</em></h1>
      <p className="subtitle">
        Objetivo: {fmt0(T.kcal)} kcal · {T.protein_g} g prot · {T.carbs_g} g carb · {T.fat_g} g grasa · {fiberTarget(T.fiber_g)} g fibra
      </p>

      {/* Calendario mensual */}
      <section className="card">
        <div className="row spread" style={{ marginBottom: 10 }}>
          <button className="cal-nav" aria-label="Mes anterior" onClick={() => shiftMonth(-1)} disabled={curMonth <= minM}>‹</button>
          <strong style={{ fontFamily: 'var(--font-display)', fontSize: 20, textTransform: 'capitalize' }}>{MESES[m - 1]} {y}</strong>
          <button className="cal-nav" aria-label="Mes siguiente" onClick={() => shiftMonth(1)} disabled={curMonth >= maxM}>›</button>
        </div>
        <div className="cal">
          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => <span key={d} className="cal-h">{d}</span>)}
          {Array.from({ length: offset }, (_, i) => <span key={'e' + i} />)}
          {Array.from({ length: nDays }, (_, i) => {
            const date = `${curMonth}-${String(i + 1).padStart(2, '0')}`;
            const pd = plan.days.find((d) => d.date === date);
            const n = monthLogs.filter((l) => l.fecha === date).length;
            return (
              <button key={date} className="cal-d" aria-pressed={date === selected} aria-label={`${i + 1}${pd ? ', con plan' : ''}${n ? `, ${n} comidas registradas` : ''}`}
                data-today={date === today} data-plan={!!pd} onClick={() => setSel(date)}>
                {i + 1}
                <i>{pd ? (n ? '●'.repeat(Math.min(n, 4)) : pd.partial ? '◌' : '·') : ''}</i>
              </button>
            );
          })}
        </div>
        <p className="muted small" style={{ margin: '8px 0 0' }}>· con plan · ◌ con comidas flexibles · ● comidas registradas</p>
      </section>

      <h2 className="sec">{new Date(selected + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>

      {!dm ? (
        <p className="empty">No hay menú planificado para este día.</p>
      ) : (
        <>
          <section className="card">
            <div className="row spread">
              <div><p className="label" style={{ margin: 0 }}>Planificado</p><span className="big-num" style={{ fontSize: 30 }}>{fmt0(planned!.t.kcal)}</span><span className="unit">kcal</span></div>
              <div style={{ textAlign: 'right' }}><p className="label" style={{ margin: 0 }}>Consumido</p><span className="big-num" style={{ fontSize: 30 }}>{logs.length ? fmt0(real.t.kcal) : '—'}</span><span className="unit">kcal</span></div>
            </div>
            <MacroRow p={planned!.t} r={logs.length ? real.t : null} />
            {dm.partial && <p className="muted small" style={{ marginBottom: 0 }}>Incluye comidas flexibles: sus valores no se suman (no se inventan).</p>}
            {real.unknown > 0 && <p className="muted small" style={{ marginBottom: 0 }}>{real.unknown} registro(s) sin datos nutricionales.</p>}
          </section>

          {SLOTS.map((s) => {
            const rid = dm.meals[s];
            const r = rid ? plan.recipes[rid] : null;
            const lg = loggedSlot(s);
            return (
              <button key={s} className="card meal meal-photo" onClick={() => setOpen({ slot: s, recipeId: rid })}>
                <RecipeImage r={r} label={r ? labels[rid!] : 'Comida flexible'} className="meal-img" />
                <div className="meal-body">
                  <div className="row spread">
                    <p className="label" style={{ margin: 0 }}>{SLOT_ES[s]}{dm.subbed.includes(s) ? ' · sust.' : ''}</p>
                    {lg ? <span className="pill">✓</span> : favs.includes(rid ?? '') ? <span aria-label="Favorita">★</span> : null}
                  </div>
                  <h3>{r ? labels[rid!] : 'Comida flexible'}</h3>
                  <p className="muted small" style={{ margin: 0 }}>
                    {r ? `${fmt0(r.nutrition.kcal)} kcal · ${Math.round(r.nutrition.protein_g)} g prot${r.total_min ? ` · ${r.total_min} min` : ''}${isRobot(r) ? ' · MC' : ''}` : 'Sin valores nutricionales'}
                  </p>
                </div>
              </button>
            );
          })}
        </>
      )}

      {favs.length > 0 && (
        <section className="card">
          <p className="label">Favoritas ★</p>
          {favs.filter((f) => plan.recipes[f]).map((f) => (
            <div key={f} className="row small" style={{ padding: '7px 0', borderBottom: '1px solid var(--line)', gap: 12 }}>
              <RecipeImage r={plan.recipes[f]} label={labels[f]} className="thumb" />
              <span>{labels[f]} · {fmt0(plan.recipes[f].nutrition.kcal)} kcal</span>
            </div>
          ))}
        </section>
      )}

      {plan.notes && (
        <details className="card"><summary className="label" style={{ cursor: 'pointer' }}>Notas del plan</summary>
          <ul className="small" style={{ paddingLeft: 18, marginBottom: 0 }}>{plan.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </details>
      )}

      {open && <RecipeSheet plan={plan} labels={labels} date={selected} slot={open.slot} recipeId={open.recipeId}
        log={loggedSlot(open.slot)} favs={favs} subbed={!!subs?.[`${selected}|${open.slot}`]} onClose={() => setOpen(null)} />}
    </>
  );
}

function MacroRow({ p, r }: { p: Macros; r: Macros | null }) {
  const items: [string, keyof Macros][] = [['Prot.', 'protein_g'], ['Carb.', 'carbs_g'], ['Grasa', 'fat_g'], ['Fibra', 'fiber_g']];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginTop: 12 }}>
      {items.map(([l, k]) => (
        <div key={k} className="small"><div className="muted">{l}</div><strong style={{ whiteSpace: 'nowrap' }}>{r ? Math.round(r[k]) : '—'} / {Math.round(p[k])} g</strong></div>
      ))}
    </div>
  );
}

function RecipeSheet({ plan, labels, date, slot, recipeId, log, favs, subbed, onClose }: {
  plan: NutritionPlan; labels: Record<string, string>; date: string; slot: Slot; recipeId: string | null;
  log: MealLog | undefined; favs: string[]; subbed: boolean; onClose: () => void;
}) {
  const r = recipeId ? plan.recipes[recipeId] : null;
  const [swap, setSwap] = useState(false);
  const [flexName, setFlexName] = useState('');
  const options = slotOptions(plan)[slot].filter((o) => o !== recipeId);

  const logIt = async () => {
    await db.rec_meals.add({
      fecha: date, slot, recipeId, ts: Date.now(), segunPlan: !!r,
      nombre: r ? labels[recipeId!] : flexName.trim() || 'Comida flexible',
      macros: r ? { ...r.nutrition } : null,
    });
    onClose();
  };
  const unlog = async () => { if (log?.id && confirm('¿Eliminar este registro de consumo?')) { await db.rec_meals.delete(log.id); onClose(); } };
  const toggleFav = async () => {
    if (!recipeId) return;
    const next = favs.includes(recipeId) ? favs.filter((f) => f !== recipeId) : [...favs, recipeId];
    await db.meta.put({ key: 'favoritos', value: next });
  };
  const setSub = async (rid: string | null) => {
    const cur = ((await db.meta.get('sustituciones'))?.value ?? {}) as Record<string, string>;
    const key = `${date}|${slot}`;
    if (rid === null) delete cur[key]; else cur[key] = rid;
    await db.meta.put({ key: 'sustituciones', value: cur });
    onClose();
  };
  const steps = r ? r.steps.split(/;\s+|\.\s+(?=[A-ZÁÉÍÓÚ])/).map((x) => x.trim()).filter(Boolean) : [];

  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet recipe" role="dialog" aria-label={r ? labels[recipeId!] : 'Comida flexible'}>
        <div className="grab" />
        {r && <RecipeImage r={r} label={labels[recipeId!]} className="hero" />}
        {r?.image_source?.toLowerCase().includes('ai') && <p className="img-note">Imagen ilustrativa generada por IA: no representa las cantidades exactas.</p>}
        <div className="row spread">
          <p className="kicker" style={{ margin: 0 }}>{SLOT_ES[slot]}</p>
          <button className="icon-btn" aria-label="Cerrar" onClick={onClose}>✕</button>
        </div>
        <h2 className="title" style={{ fontSize: 28 }}>{r ? labels[recipeId!] : 'Comida flexible'}</h2>

        {r ? (
          <>
            <div className="row wrap" style={{ gap: 6, margin: '6px 0 14px' }}>
              {isRobot(r) && <span className="pill">Monsieur Cuisine</span>}
              {r.total_min != null && <span className="pill">{r.total_min} min{r.prep_min != null && r.cook_min ? ` (${r.prep_min}+${r.cook_min})` : ''}</span>}
              {r.difficulty && <span className="pill">{DIFF_ES[r.difficulty] ?? r.difficulty}</span>}
              <span className="pill">{r.servings} ración</span>
              <span className="pill">Valores estimados</span>
            </div>
            <div className="macro-grid">
              <div><b>{fmt0(r.nutrition.kcal)}</b>kcal</div><div><b>{Math.round(r.nutrition.protein_g)}</b>prot. g</div>
              <div><b>{Math.round(r.nutrition.carbs_g)}</b>carb. g</div><div><b>{Math.round(r.nutrition.fat_g)}</b>grasa g</div><div><b>{Math.round(r.nutrition.fiber_g)}</b>fibra g</div>
            </div>
            <p className="label" style={{ marginTop: 18 }}>Ingredientes</p>
            {r.ingredients.map((i) => (
              <div key={i.food_id} className="row spread small" style={{ padding: '6px 0', borderBottom: '1px solid rgba(88,56,45,.12)' }}>
                <span>{foodName(i.food_id)}</span><strong>{i.grams % 1 ? i.grams.toFixed(1).replace('.', ',') : i.grams} g</strong>
              </div>
            ))}
            <p className="label" style={{ marginTop: 18 }}>Preparación</p>
            <ol className="small" style={{ paddingLeft: 20, margin: 0 }}>{steps.map((s) => <li key={s} style={{ marginBottom: 6 }}>{s.replace(/\.$/, '')}.</li>)}</ol>
          </>
        ) : (
          <>
            <p>Comida libre: no tiene valores nutricionales planificados y no se inventan.</p>
            {!log && <input type="text" value={flexName} onChange={(e) => setFlexName(e.target.value)} placeholder="¿Qué has comido? (opcional)" aria-label="Nombre de la comida" />}
          </>
        )}

        <div className="row wrap" style={{ marginTop: 18 }}>
          {log ? <button className="btn ghost" onClick={unlog}>Quitar registro</button>
            : <button className="btn" onClick={logIt}>{r ? 'Lo he comido' : 'Registrar'}</button>}
          {r && <button className="btn ghost" onClick={toggleFav} aria-pressed={favs.includes(recipeId!)}>{favs.includes(recipeId!) ? '★ Favorita' : '☆ Favorita'}</button>}
          {options.length > 0 && <button className="btn ghost" onClick={() => setSwap(!swap)}>Sustituir</button>}
          {subbed && <button className="btn ghost" onClick={() => setSub(null)}>Volver al plan</button>}
        </div>

        {swap && (
          <div style={{ marginTop: 14 }}>
            <p className="label">Sustituir por (se recalculan los macros del día)</p>
            {options.map((o) => {
              const d = plan.recipes[o].nutrition.kcal - (r?.nutrition.kcal ?? 0);
              return (
                <button key={o} className="swap" onClick={() => setSub(o)}>
                  <span>{labels[o]}</span>
                  <span className="muted small">{fmt0(plan.recipes[o].nutrition.kcal)} kcal{r ? ` (${d >= 0 ? '+' : '−'}${fmt0(Math.abs(d))})` : ''}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
