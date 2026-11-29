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

# /RELEVO · v0.2.0-faseB · 29/11/2026

**Cambios realizados**
- Importador de los archivos de ChatGPT tal cual (NUTRITION_*.json y TRAINING_PLAN.json, schema 1.0), con validación. Importar un plan solo reemplaza el plan: **los registros personales no se tocan**.
- FUEL: calendario mensual, 4 comidas/día, receta con ingredientes en gramos, preparación paso a paso, distintivo Monsieur Cuisine, macros por ración, planificado vs consumido, sustitución con recálculo de macros, favoritas, comidas flexibles registrables sin valores (null).
- Consumo: los macros se guardan como foto al registrar → reimportar o corregir el plan no altera el historial.
- TRAIN: rutina semanal, registro por serie (kg, reps, RIR, molestia 0–10), prerrelleno con la última sesión, "Última vez", temporizador de descanso (+30 s), cardio opcional, días de descanso, adaptaciones visibles, vídeos marcados "pendiente de verificación" (media_url null, no se inventan).
- HOME: consumo real, próxima comida pendiente, entreno del día desde el plan.
- Esquema de datos v2 (rec_meals, rec_sets) con migración automática.

**Verificación de los datos de ChatGPT (con código)**
- 33/33 recetas: macros = suma de ingredientes ✓ · 32/32 días: totales correctos ✓ · 5/5 listas de compra cuadran con el menú ✓
- ⚠️ **0 de 28 días completos dentro del rango 1.750–1.850 kcal.** Mín. 1.898 · máx. 2.283 · media 2.107 kcal. No se ha modificado: decisión de ChatGPT/usuaria.
- Recetas con nombre repetido (yb/ya/yn, ea/et/eq, sn/sa/sb/sc/sw, cz/ck/cm): la app añade automáticamente el ingrediente diferenciador al nombre.
- `tomato` vs `freshTomato`: se muestran como "Tomate" y "Tomate fresco". Confirmar si `tomato` es triturado/tomate frito.

**Pruebas ejecutadas (Chromium, iPhone 390×844, reloj simulado 30/11–07/12)**
- Importación de ambos planes ✓ · El agua registrada antes sobrevive a la importación ✓
- FUEL total 1.898 kcal ✓ · Receta bacalao con Monsieur Cuisine ✓ · Registro de consumo 524 kcal ✓
- Sustitución recalcula 1.959 kcal ✓ · Día 24/12 flexible sin valores ✓
- Series + temporizador ✓ · Prerrelleno ✓ · "Última vez" la semana siguiente ✓ · Viernes descanso ✓
- Reimportar conserva el consumo ✓ · Exportación incluye comidas y series ✓ · Fase A sin regresiones ✓ · 0 errores de consola

**Decisiones pendientes**
1. ChatGPT: ajustar el menú al rango 1.750–1.850 kcal (o confirmar el rango).
2. ChatGPT: recetas de TREATS (pendientes de consolidación).
3. ChatGPT: check-in semanal usa escalas 0–10 y horas de sueño; CARE diario usa 1–5. ¿Unificar?
4. Fuente de vídeos de ejercicios.
5. Objetivo diario de agua.

**Próxima tarea:** Fase C — SHOP (lista desde el menú + sustituciones, por categorías, presupuesto 50–75 €), SCAN (ZXing + Open Food Facts + OCR), PANTRY.
