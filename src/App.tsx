import { useEffect, useState } from 'react';
import { MODULES, NAV_MAIN, NAV_MORE, Icons, type ModuleId } from './modules';
import Home from './screens/Home';
import Care from './screens/Care';
import Settings from './screens/Settings';
import Placeholder from './screens/Placeholder';
import Fuel from './screens/Fuel';
import Train from './screens/Train';
import { requestPersistence } from './db';

function readHash(): ModuleId {
  const h = location.hash.replace('#/', '') as ModuleId;
  return h in MODULES ? h : 'home';
}

export default function App() {
  const [route, setRoute] = useState<ModuleId>(readHash);
  const [moreOpen, setMoreOpen] = useState(false);
  const mod = MODULES[route];

  useEffect(() => {
    const onHash = () => setRoute(readHash());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.body.dataset.theme = mod.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mod.themeColor);
    scrollTo({ top: 0 });
  }, [mod]);

  useEffect(() => {
    // Solicita almacenamiento persistente al abrir (mitiga borrado en Safari).
    requestPersistence().catch(() => {});
  }, []);

  const go = (id: ModuleId) => {
    setMoreOpen(false);
    location.hash = `#/${id}`;
  };

  const inMore = NAV_MORE.includes(route);

  return (
    <>
      <main className="app" data-theme={mod.theme}>
        {route === 'home' && <Home go={go} />}
        {route === 'care' && <Care />}
        {route === 'settings' && <Settings />}
        {route === 'fuel' && <Fuel />}
        {route === 'train' && <Train />}
        {!['home', 'care', 'settings', 'fuel', 'train'].includes(route) && <Placeholder id={route} />}
      </main>

      <nav className="nav" aria-label="Navegación principal">
        <ul>
          {NAV_MAIN.map((id) => (
            <li key={id}>
              <button aria-current={route === id ? 'page' : undefined} onClick={() => go(id)}>
                {Icons[id]}
                {MODULES[id].nombre}
              </button>
            </li>
          ))}
          <li>
            <button
              aria-current={inMore ? 'page' : undefined}
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen(true)}
            >
              {Icons.more}
              MÁS
            </button>
          </li>
        </ul>
      </nav>

      {moreOpen && (
        <>
          <div className="sheet-backdrop" onClick={() => setMoreOpen(false)} />
          <div className="sheet" role="dialog" aria-label="Más módulos">
            <div className="grab" />
            <div className="tiles">
              {NAV_MORE.map((id) => {
                const m = MODULES[id];
                return (
                  <button
                    key={id}
                    className="tile"
                    style={{ background: m.tileBg, color: m.tileText, boxShadow: 'inset 0 0 0 1px rgba(88,56,45,.12)' }}
                    onClick={() => go(id)}
                  >
                    {Icons[id]}
                    {m.nombre}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
}
