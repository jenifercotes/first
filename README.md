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

# /RELEVO · v0.3.0 · 29/11/2026

**Cambios:** fotografías de recetas integradas (F1RST_FOOD_IMAGE_PACK_6). 33 WebP locales en public/images/recipes/<id>.webp; image_url relativo del JSON se resuelve ahí. Precargadas por el service worker (offline ✓), loading="lazy". Marcador terracota con inicial si falta imagen o falla. Visibles en: tarjetas de comidas de FUEL, detalle de receta (hero + nota "imagen ilustrativa generada por IA"), favoritas y próxima comida en HOME. Detalle de receta muestra total_min (prep+cook) y dificultad.

**Verificado:** NUTRITION_DECEMBER_V4 = V3 salvo metadatos de imagen (incluye image_alt) ✓ · 33/33 imágenes presentes ✓ · fotos cargan en FUEL/HOME/receta ✓ · sin conexión ✓ · V3 sin fotos muestra marcadores ✓ · consumo previo intacto ✓ · fases A/B sin regresiones ✓.

**Menú vigente:** NUTRITION_DECEMBER_V4.json.

**Pendiente (requisitos-consolidados-MOB.md):** Fase C — despensa inteligente (¿Qué tengo en la nevera?, con fotos), coste por plato, SHOP/SCAN base. Fase D — rediseño completo FUEL, DISCOVER (filtros con prep/total_min, difficulty, meal_types), COOK MODE, recetas externas. Las fotos ya están preparadas para reutilizarse en DISCOVER, COOK MODE y PANTRY.
Siguen pendientes: TREATS (recetas y fotos), escalas CARE vs check-in, objetivo de agua, revisar vídeos TRAIN no verificados.
