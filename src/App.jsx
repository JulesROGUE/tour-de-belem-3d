// Tour de Belém 3D : monte la scène Three.js (canvas plein écran) et la petite surcouche HTML.
import { useEffect, useRef, useState } from 'react';
import { createEngine } from './scene/engine.js';
import { VIEWPOINTS, viewFromHash } from './viewpoints.js';
import Overlay from './ui/Overlay.jsx';
import './ui/overlay.css';

const isDark = () => document.documentElement.dataset.theme === 'dark';

export default function App() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [view, setView] = useState(viewFromHash);
  const [night, setNight] = useState(isDark);
  const [touring, setTouring] = useState(false);

  useEffect(() => {
    const engine = createEngine(canvasRef.current, { view: viewFromHash(), night: isDark(), onTourChange: setTouring });
    engineRef.current = engine;

    const onHash = () => {
      const id = viewFromHash();
      setView(id);
      engine.flyTo(id);
    };
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const vp = VIEWPOINTS.find((v) => v.key === e.key);
      if (vp) goTo(vp.id);
      else if (e.key === 'n' || e.key === 'N') toggleNight();
      else if (e.key === 'v' || e.key === 'V') engine.toggleTour();
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function goTo(id) {
    if (location.hash === `#${id}`) {
      setView(id);
      engineRef.current?.flyTo(id);
    } else {
      location.hash = id;
    }
  }

  function toggleNight() {
    const next = !isDark();
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    setNight(next);
    engineRef.current?.setNight(next);
  }

  return (
    <div className="scene-root">
      <canvas ref={canvasRef} className="scene-canvas" aria-label="Tour de Belém en 3D" />
      <Overlay
        view={view}
        night={night}
        touring={touring}
        onView={goTo}
        onToggleNight={toggleNight}
        onToggleTour={() => engineRef.current?.toggleTour()}
      />
    </div>
  );
}
