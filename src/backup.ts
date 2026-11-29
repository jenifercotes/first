import { db, EXPORT_TABLES, SCHEMA_VERSION, APP_VERSION, todayISO } from './db';
import { detectPlan, validateNutrition, validateTraining, type NutritionPlan, type TrainingPlan } from './planData';

export interface ExportFile {
  app: 'F1RST.';
  appVersion: string;
  schemaVersion: number;
  exportado: string; // ISO
  datos: Record<string, unknown[]>;
}

export async function buildExport(): Promise<ExportFile> {
  const datos: Record<string, unknown[]> = {};
  for (const t of EXPORT_TABLES) datos[t] = await db.table(t).toArray();
  return {
    app: 'F1RST.',
    appVersion: APP_VERSION,
    schemaVersion: SCHEMA_VERSION,
    exportado: new Date().toISOString(),
    datos,
  };
}

export function downloadJSON(obj: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportAll() {
  const data = await buildExport();
  const d = new Date();
  const stamp = `${todayISO(d)}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
  downloadJSON(data, `f1rst-copia-${stamp}.json`);
  await db.meta.put({ key: 'ultimaExportacion', value: data.exportado });
}

/** Validación estructural del archivo. Devuelve lista de errores (vacía = válido). */
export function validateExport(raw: unknown): string[] {
  const errs: string[] = [];
  if (typeof raw !== 'object' || raw === null) return ['El archivo no contiene un objeto JSON.'];
  const f = raw as Partial<ExportFile>;
  if (f.app !== 'F1RST.') errs.push('El archivo no es una copia de F1RST.');
  if (typeof f.schemaVersion !== 'number') errs.push('Falta la versión de esquema.');
  else if (f.schemaVersion > SCHEMA_VERSION)
    errs.push(`La copia es de una versión más nueva (esquema ${f.schemaVersion}). Actualiza la app antes de importar.`);
  if (typeof f.datos !== 'object' || f.datos === null) {
    errs.push('Falta el bloque "datos".');
    return errs;
  }
  for (const [k, v] of Object.entries(f.datos)) {
    if (!(EXPORT_TABLES as readonly string[]).includes(k)) errs.push(`Tabla desconocida: ${k}`);
    else if (!Array.isArray(v)) errs.push(`La tabla ${k} no es una lista.`);
  }
  const water = (f.datos as Record<string, unknown[]>).rec_water;
  if (Array.isArray(water))
    water.forEach((w, i) => {
      const e = w as Record<string, unknown>;
      if (typeof e.fecha !== 'string' || typeof e.ml !== 'number') errs.push(`rec_water[${i}] mal formado.`);
    });
  const care = (f.datos as Record<string, unknown[]>).rec_care;
  if (Array.isArray(care))
    care.forEach((c, i) => {
      if (typeof (c as Record<string, unknown>).fecha !== 'string') errs.push(`rec_care[${i}] sin fecha.`);
    });
  return errs;
}

/** Guarda una copia interna (se conservan las 5 más recientes). */
export async function internalBackup(motivo: string) {
  const data = await buildExport();
  await db.backups.add({ ts: Date.now(), motivo, json: JSON.stringify(data) });
  const all = await db.backups.orderBy('ts').primaryKeys();
  if (all.length > 5) await db.backups.bulkDelete(all.slice(0, all.length - 5));
  return data;
}

/**
 * Importa una copia completa.
 * 1) valida, 2) copia de seguridad interna + descarga, 3) reemplaza en una transacción.
 */
export async function importAll(raw: unknown): Promise<{ ok: boolean; errores: string[]; tipo?: string }> {
  // Planes de ChatGPT: solo reemplazan el plan; los registros personales no se tocan.
  const tipo = detectPlan(raw);
  if (tipo) {
    const errs = tipo === 'nutricion' ? validateNutrition(raw as NutritionPlan) : validateTraining(raw as TrainingPlan);
    if (errs.length) return { ok: false, errores: errs };
    await internalBackup(`antes de importar plan de ${tipo}`);
    await db.meta.put({ key: tipo === 'nutricion' ? 'plan_nutricion' : 'plan_entreno', value: raw });
    if (tipo === 'nutricion') {
      // Las sustituciones de días que ya no existen en el plan nuevo se descartan.
      const p = raw as NutritionPlan;
      const subs = ((await db.meta.get('sustituciones'))?.value ?? {}) as Record<string, string>;
      const keep = Object.fromEntries(Object.entries(subs).filter(([k, v]) => p.days.some((d) => d.date === k.split('|')[0]) && p.recipes[v]));
      await db.meta.put({ key: 'sustituciones', value: keep });
    }
    return { ok: true, errores: [], tipo };
  }
  const errores = validateExport(raw);
  if (errores.length) return { ok: false, errores };
  const f = raw as ExportFile;

  // Copia interna (restaurable desde Ajustes). Sin descarga automática:
  // en el iPhone, una descarga dentro de la app instalada abre un visor que bloquea la pantalla.
  await internalBackup('antes de importar');

  const tables = EXPORT_TABLES.map((t) => db.table(t));
  await db.transaction('rw', tables, async () => {
    for (const t of EXPORT_TABLES) {
      const rows = f.datos[t];
      if (!rows) continue; // tablas ausentes en el archivo no se tocan
      await db.table(t).clear();
      await db.table(t).bulkPut(rows as object[]);
    }
  });
  return { ok: true, errores: [] };
}

export async function restoreInternal(id: number) {
  const b = await db.backups.get(id);
  if (!b) throw new Error('Copia no encontrada');
  return importAll(JSON.parse(b.json));
}
