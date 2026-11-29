import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';

/* Formatos de ChatGPT (schema_version 1.0). Se guardan tal cual en meta:
 *  - plan_nutricion  (NUTRITION_*.json)
 *  - plan_entreno    (TRAINING_PLAN.json)
 *  - sustituciones   { "AAAA-MM-DD|slot": recipeId }  (decisiones de la usuaria)
 *  - favoritos       string[]
 */
export type MacroKey = 'kcal' | 'protein_g' | 'carbs_g' | 'fat_g' | 'fiber_g';
export type Macros = Record<MacroKey, number>;
export type Slot = 'breakfast' | 'lunch' | 'snack' | 'dinner';
export const SLOTS: Slot[] = ['breakfast', 'lunch', 'snack', 'dinner'];
export const SLOT_ES: Record<Slot | 'extra', string> = {
  breakfast: 'Desayuno', lunch: 'Comida', snack: 'Merienda', dinner: 'Cena', extra: 'Extra',
};

export interface Recipe {
  name: string;
  servings: number;
  ingredients: { food_id: string; grams: number }[];
  steps: string;
  nutrition: Macros;
  prep_min?: number | null; cook_min?: number | null; total_min?: number | null;
  difficulty?: 'easy' | 'medium' | 'hard' | null;
  meal_types?: Slot[];
  image_url?: string | null; image_alt?: string | null; image_source?: string | null;
  image_credit?: string | null; image_license?: string | null; image_status?: string | null;
}

export const DIFF_ES: Record<string, string> = { easy: 'Fácil', medium: 'Media', hard: 'Alta' };

/** Imagen de una receta. Las rutas relativas del pack (images/<id>.webp) se sirven
 *  desde la propia app (public/images/recipes) y quedan disponibles sin conexión. */
export function recipeImage(r: Recipe | null | undefined): string | null {
  const u = r?.image_url;
  if (!u) return null;
  if (/^(https?:|data:|blob:)/.test(u)) return u;
  const file = u.split('/').pop();
  return file ? `./images/recipes/${file}` : null;
}
export interface NutritionPlan {
  schema_version: string;
  status?: string;
  targets: { kcal: number; protein_g: number; carbs_g: number; fat_g: number; fiber_g: number | [number, number] };
  notes?: string[];
  foods_per_100g: Record<string, Macros>;
  recipes: Record<string, Recipe>;
  days: { date: string; meals: Record<Slot, string | null>; partial: boolean }[];
  shopping_lists?: { start: string; end: string; items: { food_id: string; grams: number }[] }[];
}
export interface Exercise {
  name: string; sets: number; reps: number;
  rest_seconds: number[]; rir: number[];
  media_url: string | null; media_status?: string;
}
export interface TrainingDay {
  name?: string; gym?: string; duration_min?: number; exercises?: Exercise[];
  optional?: boolean; activities?: { name: string; minutes: number }[]; rest?: boolean;
}
export interface TrainingPlan {
  schema_version: string;
  status?: string;
  week: Record<string, TrainingDay>;
  adaptations?: string[];
}

export const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
export const WEEKDAYS_ES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const DAY_NAME_ES: Record<string, string> = {
  'Upper A': 'Tren superior A', 'Upper B': 'Tren superior B',
  'Lower A': 'Tren inferior A', 'Lower B': 'Tren inferior B',
};
export function dayTitle(d: TrainingDay | undefined) {
  if (!d) return '—';
  if (d.rest) return 'Descanso';
  if (d.activities) return d.optional ? 'Cardio (opcional)' : 'Cardio';
  return DAY_NAME_ES[d.name ?? ''] ?? d.name ?? '—';
}
/** 0 = lunes */
export const weekdayIdx = (d: Date) => (d.getDay() + 6) % 7;

/** Etiquetas en español de los ingredientes (solo traducción; estados según notas del plan). */
export const FOOD_ES: Record<string, string> = {
  egg: 'Huevo', white: 'Claras de huevo', bread: 'Pan', avocado: 'Aguacate', banana: 'Plátano',
  oats: 'Avena', apple: 'Manzana', yogurt: 'Yogur', berries: 'Frutos rojos', turkey: 'Pavo',
  cod: 'Bacalao (crudo)', chickpeas: 'Garbanzos cocidos', spinach: 'Espinacas', tomato: 'Tomate',
  onion: 'Cebolla', oil: 'Aceite', chicken: 'Pollo (crudo)', rice: 'Arroz (en seco)',
  veg: 'Verduras', beef: 'Ternera (cruda)', sweetpotato: 'Boniato', zucchini: 'Calabacín',
  potato: 'Patata', tuna: 'Atún', cucumber: 'Pepino', cheese: 'Queso', lentils: 'Lentejas cocidas',
  salmon: 'Salmón (crudo)', hake: 'Merluza (cruda)', thigh: 'Contramuslo de pollo (crudo)',
  pumpkin: 'Calabaza', walnuts: 'Nueces', beans: 'Alubias cocidas', garlic: 'Ajo', broth: 'Caldo',
  paprika: 'Pimentón', cumin: 'Comino', curry: 'Curry', freshTomato: 'Tomate fresco', chocolate: 'Chocolate',
};
export const foodName = (id: string) => FOOD_ES[id] ?? id;

/** Nombre visible: si varias recetas comparten nombre, se añade lo que las diferencia. */
export function recipeLabels(plan: NutritionPlan): Record<string, string> {
  const groups: Record<string, string[]> = {};
  for (const [id, r] of Object.entries(plan.recipes)) (groups[r.name] ??= []).push(id);
  const out: Record<string, string> = {};
  for (const [name, ids] of Object.entries(groups)) {
    if (ids.length === 1) { out[ids[0]] = name; continue; }
    const sets = ids.map((id) => new Set(plan.recipes[id].ingredients.map((i) => i.food_id)));
    const common = [...sets[0]].filter((f) => sets.every((s) => s.has(f)));
    ids.forEach((id, k) => {
      const extra = [...sets[k]].filter((f) => !common.includes(f)).map((f) => foodName(f).replace(/ \(.*\)/, '').toLowerCase());
      out[id] = extra.length ? `${name} · ${extra.join(', ')}` : name;
    });
  }
  return out;
}

export const isRobot = (r: Recipe) => /monsieur cuisine|robot/i.test(r.steps);

export function useMeta<T>(key: string): T | null | undefined {
  const row = useLiveQuery(() => db.meta.get(key), [key]);
  if (row === undefined) return undefined;
  return (row?.value as T) ?? null;
}
export const useNutrition = () => useMeta<NutritionPlan>('plan_nutricion');
export const useTraining = () => useMeta<TrainingPlan>('plan_entreno');
export const useSubs = () => useMeta<Record<string, string>>('sustituciones');

/** Plan de un día con las sustituciones aplicadas. */
export function dayMeals(plan: NutritionPlan, subs: Record<string, string> | null | undefined, date: string) {
  const d = plan.days.find((x) => x.date === date);
  if (!d) return null;
  const meals = {} as Record<Slot, string | null>;
  for (const s of SLOTS) meals[s] = subs?.[`${date}|${s}`] ?? d.meals[s] ?? null;
  return { meals, partial: SLOTS.some((s) => meals[s] === null), subbed: SLOTS.filter((s) => subs?.[`${date}|${s}`]) };
}

export function sumMacros(list: (Macros | null | undefined)[]) {
  const t: Macros = { kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0, fiber_g: 0 };
  let unknown = 0;
  for (const m of list) {
    if (!m) { unknown++; continue; }
    for (const k of Object.keys(t) as MacroKey[]) t[k] += m[k];
  }
  return { t, unknown };
}

/** Recetas usadas en cada franja (opciones válidas de sustitución). */
export function slotOptions(plan: NutritionPlan): Record<Slot, string[]> {
  const o: Record<Slot, Set<string>> = { breakfast: new Set(), lunch: new Set(), snack: new Set(), dinner: new Set() };
  for (const d of plan.days) for (const s of SLOTS) if (d.meals[s]) o[s].add(d.meals[s]!);
  return Object.fromEntries(SLOTS.map((s) => [s, [...o[s]]])) as Record<Slot, string[]>;
}

export const fmt0 = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const fiberTarget = (f: number | [number, number]) => (Array.isArray(f) ? `${f[0]}–${f[1]}` : String(f));

// ── Validación de los archivos de ChatGPT ──
export function detectPlan(raw: unknown): 'nutricion' | 'entreno' | null {
  if (typeof raw !== 'object' || !raw) return null;
  const o = raw as Record<string, unknown>;
  if (o.recipes && o.days && o.foods_per_100g) return 'nutricion';
  if (o.week && typeof o.week === 'object') return 'entreno';
  return null;
}
export function validateNutrition(p: NutritionPlan): string[] {
  const e: string[] = [];
  if (!p.targets || typeof p.targets.kcal !== 'number') e.push('Faltan los objetivos (targets).');
  if (!Array.isArray(p.days)) e.push('Falta la lista de días.');
  for (const [id, r] of Object.entries(p.recipes ?? {})) {
    if (!Array.isArray(r.ingredients)) e.push(`Receta ${id} sin ingredientes.`);
    if (r.nutrition && typeof r.nutrition.kcal !== 'number') e.push(`Receta ${id} con macros mal formados.`);
    r.ingredients?.forEach((i) => { if (!p.foods_per_100g[i.food_id]) e.push(`Receta ${id}: alimento desconocido ${i.food_id}.`); });
  }
  for (const d of p.days ?? []) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) e.push(`Fecha no válida: ${d.date}`);
    for (const s of SLOTS) { const v = d.meals?.[s]; if (v && !p.recipes[v]) e.push(`${d.date} ${s}: receta ${v} no existe.`); }
  }
  return e.slice(0, 8);
}
export function validateTraining(p: TrainingPlan): string[] {
  const e: string[] = [];
  for (const w of WEEKDAYS) if (!p.week[w]) e.push(`Falta el día ${w}.`);
  for (const [w, d] of Object.entries(p.week)) d.exercises?.forEach((x, i) => {
    if (!x.name || typeof x.sets !== 'number') e.push(`${w}: ejercicio ${i + 1} mal formado.`);
  });
  return e.slice(0, 8);
}
