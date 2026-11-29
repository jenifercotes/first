# F1RST. · Soy mi prioridad

PWA personal (React + TypeScript + Vite + Dexie/IndexedDB). Datos 100 % locales en el dispositivo.

## Comandos

```bash
npm install
npm run dev       # desarrollo
npm run build     # genera dist/ (lista para publicar en HTTPS)
npm run preview   # sirve dist/ en local
node scripts/icons.mjs   # regenera iconos PWA
```

## Estructura

```
src/
  db.ts            Esquema Dexie v1 (plan_* / rec_* / meta / backups)
  backup.ts        Exportar · validar · copia previa · importar · restaurar
  plan.ts          Perfil y plan personal (se cargan desde JSON propio, no viven en el código)
  modules.tsx      Módulos, temas por módulo e iconos
  index.css        Terracotta Collection (variables CSS por tema)
  App.tsx          Navegación inferior + hoja "Más"
  screens/         Home · Care · Settings · Placeholder
public/            Iconos PWA (F1. sobre terracota)
```

---

# /RELEVO · v0.2.2 · 29/11/2026

**v0.2.2:** actualización automática de la PWA corregida (skipWaiting + clientsClaim + comprobación al volver a la app); verificada en el iPhone de la usuaria. Saludo: inicial del nombre en Playfair recta (la J cursiva se leía como T), resto en cursiva cacao.

**Cambios realizados**
- Saludo de HOME en Playfair Display cursiva completa, color cacao #58382D (decisión tipográfica aprobada). Fuente cargada y verificada (document.fonts ✓). La J cursiva desciende bajo la línea base con gancho; la T no: son distinguibles. Sin cambios de voz (no existe saludo hablado; punto 6 del documento de requisitos descartado según la decisión definitiva).
- TRAIN: vídeos de TRAINING_PLAN_MEDIA.json. YouTube → reproductor oficial youtube-nocookie bajo demanda + enlace "Abrir en YouTube" de respaldo. Páginas HTML → "Ver técnica ↗" en navegador externo (nunca como MP4).

**Verificación de TRAINING_PLAN_MEDIA.json**
- Resto del plan idéntico al original (solo cambian media_url, media_status y status) ✓
- YouTube, título comprobado: Press pecho máquina (NASM) ✓ · Remo apoyo pecho (Renaissance Periodization) ✓ · Jalón neutro (PureGym, agarre V) ✓ · Press convergente (Technogym, Andy Galloway) ✓
- Tríceps polea (uHv7uy0FLTM): no se pudo comprobar (YouTube redirige fuera). Revisar.
- Muscle & Strength (curl bíceps, prensa, extensión, femoral, abductores, gemelos): páginas existentes, tituladas "Video Guide", pero el vídeo no aparece en el contenido leído (posible reproductor embebido no visible). Confirmar reproducción en el iPhone; si no hay vídeo, pedir alternativas en YouTube.
- Erika Kehrwald (tríceps cuerda): no comprobada.

**Pruebas:** serie registrada antes de importar MEDIA se conserva ✓ · iframe YouTube correcto ✓ · enlace externo M&S ✓ · Fases A/B sin regresiones ✓ · 0 errores.

**Pendiente (requisitos JAI TEAM, priorizados)**
- Fase C: ¿Qué tengo en la nevera? (PANTRY), coste por receta/ración (SHOP+FUEL), SHOP y SCAN base, pruebas de enlaces TRAIN en iPhone.
- Fase D: COOK MODE, DISCOVER, importación de recetas externas.
- Datos que faltan para DISCOVER: tiempo de preparación, dificultad y tipo de comida por receta (no existen en el JSON; no se inventan).
- Siguen pendientes: TREATS, escalas CARE vs check-in semanal, objetivo de agua.
