import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, APP_VERSION, SCHEMA_VERSION, requestPersistence } from '../db';
import { exportAll, importAll, restoreInternal } from '../backup';
import { usePerfil, savePerfil } from '../plan';
import { useNutrition, useTraining } from '../planData';

export default function Settings() {
  const perfil = usePerfil();
  const nut = useNutrition();
  const tr = useTraining();
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const lastExport = useLiveQuery(() => db.meta.get('ultimaExportacion'), []);
  const backups = useLiveQuery(() => db.backups.orderBy('ts').reverse().toArray(), []);
  const standalone =
    matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(null));
  }, []);

  const onExport = async () => {
    await exportAll();
    setMsg({ ok: true, text: 'Copia exportada. Guárdala en Archivos o iCloud Drive.' });
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      const raw = JSON.parse(await f.text());
      const isPlan = !!(raw && (raw.recipes || raw.week));
      if (!confirm(isPlan
        ? 'Se cargará este plan y sustituirá al plan anterior. Tus registros (comidas, entrenos, agua, diario) no se modifican. ¿Continuar?'
        : 'Importar reemplazará los datos actuales por los del archivo. Antes se guardará una copia interna de lo que tienes ahora (restaurable abajo). ¿Continuar?')) return;
      const r = await importAll(raw);
      setMsg(r.ok
        ? { ok: true, text: r.tipo ? `Plan de ${r.tipo} cargado. Tus registros siguen intactos.` : 'Importación completada. Se guardó una copia interna previa.' }
        : { ok: false, text: r.errores.join(' ') });
    } catch {
      setMsg({ ok: false, text: 'El archivo no es un JSON válido.' });
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onRestore = async (id: number, ts: number) => {
    if (!confirm(`¿Volver al estado del ${new Date(ts).toLocaleString('es-ES')}? Se perderá lo que hayas cargado o registrado después (se guarda una copia interna del estado actual).`)) return;
    const r = await restoreInternal(id);
    setMsg(r.ok ? { ok: true, text: 'Copia restaurada.' } : { ok: false, text: r.errores.join(' ') });
  };

  const daysSince = lastExport?.value ? Math.floor((Date.now() - Date.parse(lastExport.value as string)) / 864e5) : null;

  return (
    <>
      <p className="kicker">Ajustes</p>
      <h1 className="title">Mis <em>datos</em></h1>
      <p className="subtitle">Todo se guarda solo en este dispositivo.</p>

      <section className="card">
        <label className="label" htmlFor="nombre" style={{ display: 'block' }}>Tu nombre</label>
        <input id="nombre" type="text" autoComplete="given-name" defaultValue={perfil?.nombre ?? ''} key={perfil?.nombre ?? 'x'}
          onBlur={(e) => savePerfil({ nombre: e.target.value.trim() || undefined })} placeholder="Para el saludo de HOME" />
        <p className="muted small" style={{ margin: '10px 0 0' }}>
          Menú: <strong>{nut ? `cargado ✓ (${nut.days.length} días)` : 'sin cargar'}</strong> · Entreno: <strong>{tr ? 'cargado ✓' : 'sin cargar'}</strong><br />
          Importa con "Importar JSON" los archivos de ChatGPT (NUTRITION y TRAINING_PLAN).
        </p>
      </section>

      <section className="card">
        <p className="label">Copia de seguridad</p>
        <p style={{ marginTop: 0 }}>
          {daysSince === null ? 'Aún no has exportado ninguna copia.'
            : daysSince === 0 ? 'Última copia: hoy.'
            : `Última copia: hace ${daysSince} día${daysSince === 1 ? '' : 's'}.`}
          {daysSince !== null && daysSince >= 7 && <strong> Te recomiendo exportar una nueva.</strong>}
        </p>
        <div className="row wrap">
          <button className="btn" onClick={onExport}>Exportar JSON</button>
          <button className="btn ghost" onClick={() => fileRef.current?.click()}>Importar JSON</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="visually-hidden"
            onChange={(e) => onFile(e.target.files?.[0])} aria-label="Archivo de copia de seguridad" />
        </div>
        {msg && (
          <p role="status" className="small" style={{ marginBottom: 0, color: msg.ok ? 'var(--oliva-profunda)' : 'var(--terracota-profunda)', fontWeight: 600 }}>
            {msg.text}
          </p>
        )}
      </section>

      <section className="card">
        <p className="label">Almacenamiento</p>
        <p style={{ marginTop: 0 }}>
          Instalada en pantalla de inicio: <strong>{standalone ? 'sí' : 'no'}</strong><br />
          Almacenamiento persistente: <strong>{persisted === null ? 'no disponible' : persisted ? 'concedido' : 'no concedido'}</strong>
        </p>
        {!persisted && (
          <button className="btn ghost" onClick={async () => setPersisted(await requestPersistence())}>Solicitar de nuevo</button>
        )}
        <p className="empty" style={{ marginTop: 14 }}>
          ⚠️ Si borras los datos de Safari o desinstalas la app, se eliminarán tus registros. Exporta una copia con regularidad.
          {!standalone && ' En iPhone: Compartir → "Añadir a pantalla de inicio" para protegerlos mejor.'}
        </p>
      </section>

      {backups && backups.length > 0 && (
        <section className="card">
          <p className="label">Copias internas automáticas</p>
          {backups.map((b) => (
            <div key={b.id} className="row spread small" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
              <span>{new Date(b.ts).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })} · {b.motivo}</span>
              <button className="btn ghost" style={{ minHeight: 36, padding: '0 12px', fontSize: 13 }} onClick={() => onRestore(b.id!, b.ts)}>
                Restaurar
              </button>
            </div>
          ))}
        </section>
      )}

      <p className="muted small">F1RST. v{APP_VERSION} · esquema de datos {SCHEMA_VERSION}</p>
    </>
  );
}
