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

# /RELEVO · v0.1.0-faseA · 29/11/2026

**Cambios realizados**
- Proyecto creado desde cero (no existía código previo).
- Navegación móvil: barra inferior (HOME, FUEL, TRAIN, SHOP, MÁS) + hoja con SCAN, PANTRY, TREATS, CARE, PROGRESS, AJUSTES.
- 9 módulos con su ambiente cromático del brief; barra de estado del iPhone adaptada a cada uno.
- HOME: resumen del día, objetivos aprobados, entreno del día según la semana aprobada, hidratación +250 ml con deshacer (funcional).
- CARE: diario diario funcional (energía, hambre, sueño, lumbar, hombro, notas), guardado automático, historial.
- AJUSTES: exportar JSON, importar con validación de esquema, copia previa automática (interna + descarga), restaurar copias internas, estado de almacenamiento, aviso de borrado de datos.
- PWA: manifest, service worker, offline, icono F1. terracota, fuentes incluidas.
- Módulos pendientes muestran información real del brief y qué falta, sin botones falsos.

**Decisión de diseño aplicada (accesibilidad)**
- Terracota #BA6548 y oliva #78836B → solo titulares grandes, iconos y decoración.
- Texto: cacao #58382D. Botón principal: terracota profunda #9E4F35 (5,1:1 con marfil).

**Pruebas ejecutadas (Chromium, viewport iPhone 390×844)**
- Agua y CARE persisten al recargar ✓ · Exportación ✓ · Importación restaura datos ✓
- Copia previa contiene el estado anterior ✓ · Archivo inválido rechazado ✓
- Navegación y hoja MÁS ✓ · Service worker activo ✓ · Funciona sin conexión ✓ · 0 errores de consola ✓
- Pendiente: prueba en iPhone real con Safari (Fase D).

**Decisiones pendientes (usuaria)**
1. Hosting HTTPS gratuito (GitHub Pages / Netlify / Cloudflare Pages).
2. Objetivo diario de hidratación (no figura en el brief; no se ha inventado).
3. Fuente de vídeos de ejercicios.

**Próxima tarea:** Fase B (FUEL, TRAIN, TREATS, registros). Necesita de ChatGPT: menú + recetas + rutina en JSON (plantilla en el informe inicial). Valores desconocidos = null.
