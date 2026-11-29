import Dexie, { type Table } from 'dexie';

/**
 * F1RST. — capa de datos local (IndexedDB vía Dexie).
 *
 * Separación de datos (brief §5):
 *  - plan_*     → datos aprobados e importables (menús, recetas, rutinas). Se pueden reemplazar.
 *  - rec_*      → registros personales. NUNCA se sobrescriben al importar un plan nuevo.
 *  - lib_*      → biblioteca de productos y despensa (Fase C).
 *  - meta/backups → ajustes y copias internas.
 *
 * Valores nutricionales desconocidos = null (nunca 0).
 */

export const SCHEMA_VERSION = 1;
export const APP_VERSION = '0.1.0-faseA';

export type Nullable<T> = T | null;

export interface Macros {
  kcal: Nullable<number>;
  proteina: Nullable<number>;
  carbohidratos: Nullable<number>;
  grasas: Nullable<number>;
  fibra: Nullable<number>;
}

// ── Plan (Fase B) ───────────────────────────────────────────
export interface PlanRecipe {
  id: string;
  nombre: string;
  comida: 'desayuno' | 'almuerzo' | 'merienda' | 'cena' | 'treat';
  raciones: number;
  ingredientes: { nombre: string; cantidad: number; unidad: string }[];
  pasos: string[];
  monsieurCuisine?: boolean;
  macrosPorRacion: Macros;
}
export interface PlanDay {
  fecha: string; // AAAA-MM-DD
  desayuno?: string;
  almuerzo?: string;
  merienda?: string;
  cena?: string;
}
export interface PlanRoutineDay {
  dia: string; // lunes…domingo
  nombre: string;
  ejercicios: unknown[];
}

// ── Registros personales ────────────────────────────────────
export interface WaterEntry {
  id?: number;
  fecha: string; // AAAA-MM-DD
  ml: number;
  ts: number;
}
export interface CareEntry {
  fecha: string; // clave primaria, un registro por día
  energia: Nullable<number>; // 1–5
  hambre: Nullable<number>; // 1–5
  sueno: Nullable<number>; // 1–5
  lumbar: Nullable<number>; // 0–10
  hombro: Nullable<number>; // 0–10
  notas: string;
  actualizado: number;
}

// ── Meta ────────────────────────────────────────────────────
export interface MetaRow {
  key: string;
  value: unknown;
}
export interface BackupRow {
  id?: number;
  ts: number;
  motivo: string;
  json: string;
}

class F1rstDB extends Dexie {
  plan_recipes!: Table<PlanRecipe, string>;
  plan_days!: Table<PlanDay, string>;
  plan_routine!: Table<PlanRoutineDay, string>;
  rec_water!: Table<WaterEntry, number>;
  rec_care!: Table<CareEntry, string>;
  meta!: Table<MetaRow, string>;
  backups!: Table<BackupRow, number>;

  constructor() {
    super('f1rst');
    this.version(1).stores({
      plan_recipes: 'id, comida',
      plan_days: 'fecha',
      plan_routine: 'dia',
      rec_water: '++id, fecha',
      rec_care: 'fecha',
      meta: 'key',
      backups: '++id, ts',
    });
  }
}

export const db = new F1rstDB();

/** Tablas incluidas en la exportación (todas salvo las copias internas). */
export const EXPORT_TABLES = [
  'plan_recipes',
  'plan_days',
  'plan_routine',
  'rec_water',
  'rec_care',
  'meta',
] as const;

export function todayISO(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Pide almacenamiento persistente (reduce el riesgo de borrado en Safari). */
export async function requestPersistence(): Promise<boolean | null> {
  if (!navigator.storage?.persist) return null;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}
