import { MODULES, type ModuleId } from '../modules';
import { usePerfil } from '../plan';

/**
 * Pantallas de módulos aún no implementados.
 * Sin botones decorativos: solo se muestra información real del brief y qué falta.
 */
const INFO: Partial<Record<ModuleId, { titulo: string; fase: string; texto: string; falta?: string }>> = {
  fuel: { titulo: 'Mi <em>menú</em>', fase: 'Fase B', texto: 'Calendario mensual, 4 comidas diarias, recetas con cantidades exactas, Monsieur Cuisine, favoritos y sustituciones con recálculo.', falta: 'Menú y recetas aprobados en JSON.' },
  train: { titulo: 'Mi <em>entreno</em>', fase: 'Fase B', texto: 'Registro de pesos, series, repeticiones, descansos, esfuerzo y molestias, con temporizador y vídeos reales.', falta: 'Ejercicios de la rutina con adaptaciones de hombro y lumbar, y fuente de vídeos aprobada.' },
  shop: { titulo: 'Mi <em>compra</em>', fase: 'Fase C', texto: 'Lista semanal generada desde el menú, por categorías, descontando la despensa. Presupuesto inicial 50–75 €.', falta: 'Requiere el menú (Fase B).' },
  scan: { titulo: 'Escanear <em>producto</em>', fase: 'Fase C', texto: 'Código de barras con Open Food Facts u OCR local de la etiqueta, siempre con confirmación manual. Los datos que falten se marcarán como desconocidos.' },
  pantry: { titulo: 'Mi <em>despensa</em>', fase: 'Fase C', texto: 'Inventario con cantidades, unidades y caducidad opcional, vinculado a la biblioteca nutricional.' },
  treats: { titulo: 'Mis <em>caprichitos</em>', fase: 'Fase B', texto: 'Recetas para disfrutar, que podrás añadir a tu consumo y a la lista de compra.', falta: 'Recetas con cantidades y macros aprobados.' },
  progress: { titulo: 'Mi <em>progreso</em>', fase: 'Fase B–D', texto: 'Peso, fuerza, actividad, energía y descanso, comparando lo planificado con lo real. Solo con datos registrados, sin rellenar huecos.' },
};

export default function Placeholder({ id }: { id: ModuleId }) {
  const info = INFO[id];
  const perfil = usePerfil();
  const T = perfil?.objetivos;
  const m = MODULES[id];
  if (!info) return null;
  return (
    <>
      <p className="kicker">{m.nombre} · {info.fase}</p>
      <h1 className="title" dangerouslySetInnerHTML={{ __html: info.titulo }} />
      <p className="subtitle">{info.texto}</p>

      {id === 'train' && perfil?.semana && (
        <section className="card">
          <p className="label">Semana aprobada</p>
          {perfil.semana.map((d, i, arr) => (
            <div key={d.dia} className="row spread" style={{ padding: '10px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--line)' : 0 }}>
              <span className="muted">{d.dia}</span>
              <strong>{d.nombre}</strong>
            </div>
          ))}
        </section>
      )}

      {id === 'fuel' && T && (
        <section className="card">
          <p className="label">Objetivos orientativos diarios</p>
          <div className="big-num">{T.kcal.toLocaleString('es-ES', { useGrouping: true })}<span className="unit">kcal{T.kcalRango ? ` · rango ${T.kcalRango.join('–')}` : ''}</span></div>
          <p className="small" style={{ marginBottom: 0 }}>
            {T.proteina} g proteína · {T.carbohidratos} g carbohidratos · {T.grasas} g grasas · {T.fibra} g fibra
          </p>
        </section>
      )}

      {id === 'treats' && perfil?.treats && (
        <section className="card">
          <p className="label">Recetario</p>
          {perfil.treats.map((t) => (
            <div key={t} style={{ padding: '9px 0', borderBottom: '1px solid var(--line)', fontFamily: 'var(--font-display)', fontSize: 19 }}>{t}</div>
          ))}
        </section>
      )}

      <div className="empty">
        <strong>En construcción.</strong> {info.falta ?? 'Se implementará en su fase.'}
      </div>
    </>
  );
}
