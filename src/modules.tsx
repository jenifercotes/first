import type { ReactNode } from 'react';

export type ModuleId =
  | 'home' | 'fuel' | 'train' | 'shop' | 'scan'
  | 'pantry' | 'treats' | 'care' | 'progress' | 'settings';

export type Theme = 'sand' | 'ivory' | 'terracotta' | 'espresso' | 'chocolate' | 'olive';

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const Icons: Record<ModuleId | 'more', ReactNode> = {
  home: <svg viewBox="0 0 24 24" {...s}><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v9.5h13V10" /><path d="M10 19.5v-5h4v5" /></svg>,
  fuel: <svg viewBox="0 0 24 24" {...s}><circle cx="12" cy="13" r="7" /><path d="M12 9.5v3.5l2 1.5" /><path d="M9 3.5h6" /></svg>,
  train: <svg viewBox="0 0 24 24" {...s}><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11" /></svg>,
  shop: <svg viewBox="0 0 24 24" {...s}><path d="M5 8h14l-1.2 11.5H6.2z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>,
  scan: <svg viewBox="0 0 24 24" {...s}><path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3" /><path d="M8 9v6M11 9v6M13.5 9v6M16 9v6" /></svg>,
  pantry: <svg viewBox="0 0 24 24" {...s}><rect x="4" y="3.5" width="16" height="17" rx="2" /><path d="M4 10h16M4 15.5h16M9 6.5h6" /></svg>,
  treats: <svg viewBox="0 0 24 24" {...s}><path d="M4 13h16l-1.5 7h-13z" /><path d="M6 13c0-3.5 2.7-6 6-6s6 2.5 6 6" /><path d="M12 7V4.5" /></svg>,
  care: <svg viewBox="0 0 24 24" {...s}><path d="M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10z" /></svg>,
  progress: <svg viewBox="0 0 24 24" {...s}><path d="M4 19h16" /><path d="M5 15l4.5-4.5 3.5 3L19 7" /><path d="M15 7h4v4" /></svg>,
  settings: <svg viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="3" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" /></svg>,
  more: <svg viewBox="0 0 24 24" {...s}><circle cx="5.5" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="18.5" cy="12" r="1.3" /></svg>,
};

export interface ModuleDef {
  id: ModuleId;
  nombre: string;
  theme: Theme;
  themeColor: string; // para la barra de estado
  tileBg: string;
  tileText: string;
}

export const MODULES: Record<ModuleId, ModuleDef> = {
  home:     { id: 'home',     nombre: 'HOME',     theme: 'sand',       themeColor: '#EFDFCE', tileBg: '#EFDFCE', tileText: '#58382D' },
  shop:     { id: 'shop',     nombre: 'SHOP',     theme: 'ivory',      themeColor: '#FFFCF6', tileBg: '#FFFCF6', tileText: '#58382D' },
  scan:     { id: 'scan',     nombre: 'SCAN',     theme: 'ivory',      themeColor: '#FFFCF6', tileBg: '#FFFCF6', tileText: '#58382D' },
  pantry:   { id: 'pantry',   nombre: 'PANTRY',   theme: 'ivory',      themeColor: '#FFFCF6', tileBg: '#FFFCF6', tileText: '#58382D' },
  train:    { id: 'train',    nombre: 'TRAIN',    theme: 'espresso',   themeColor: '#30251F', tileBg: '#30251F', tileText: '#F8EFE5' },
  fuel:     { id: 'fuel',     nombre: 'FUEL',     theme: 'terracotta', themeColor: '#F8EFE5', tileBg: '#EFDFCE', tileText: '#58382D' },
  treats:   { id: 'treats',   nombre: 'TREATS',   theme: 'chocolate',  themeColor: '#49362C', tileBg: '#49362C', tileText: '#F8EFE5' },
  care:     { id: 'care',     nombre: 'CARE',     theme: 'olive',      themeColor: '#E8EBE1', tileBg: '#E8EBE1', tileText: '#56604B' },
  progress: { id: 'progress', nombre: 'PROGRESS', theme: 'sand',       themeColor: '#EFDFCE', tileBg: '#EFDFCE', tileText: '#58382D' },
  settings: { id: 'settings', nombre: 'AJUSTES',  theme: 'ivory',      themeColor: '#FFFCF6', tileBg: '#58382D', tileText: '#F8EFE5' },
};

export const NAV_MAIN: ModuleId[] = ['home', 'fuel', 'train', 'shop'];
export const NAV_MORE: ModuleId[] = ['scan', 'pantry', 'treats', 'care', 'progress', 'settings'];
