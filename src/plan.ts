import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';

/**
 * Perfil y plan personal. NO se guardan en el código (repositorio público):
 * se cargan desde un archivo JSON propio de la usuaria (Ajustes → Importar).
 */
export interface Perfil {
  nombre?: string;
  objetivos?: {
    kcal: number;
    kcalRango?: [number, number];
    proteina: number;
    carbohidratos: number;
    grasas: number;
    fibra: string | number;
  };
  semana?: { dia: string; nombre: string }[]; // índice 0 = lunes
  treats?: string[];
}

export function usePerfil(): Perfil | undefined | null {
  const row = useLiveQuery(() => db.meta.get('perfil'), []);
  if (row === undefined) return undefined; // cargando
  return (row?.value as Perfil) ?? null;
}

export async function savePerfil(patch: Partial<Perfil>) {
  const cur = ((await db.meta.get('perfil'))?.value as Perfil) ?? {};
  await db.meta.put({ key: 'perfil', value: { ...cur, ...patch } });
}
