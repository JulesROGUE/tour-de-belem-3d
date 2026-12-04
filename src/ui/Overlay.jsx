// Surcouche HTML : carte d'information, barre des points de vue, jour/nuit, visite, aide.
import { Icon } from '../m3/index.jsx';
import { VIEWPOINTS } from '../viewpoints.js';
import { FACTS } from '../model/dimensions.js';

export default function Overlay({ view, night, touring, onView, onToggleNight, onToggleTour }) {
  return (
    <>
      <section className="ov-card" aria-label="Informations">
        <p className="ov-kicker">Lisbonne · Portugal</p>
        <h1 className="ov-title">Tour de Belém</h1>
        <p className="ov-sub">1514 – 1520 · Francisco de Arruda</p>
        <ul className="ov-facts">
          {FACTS.map((f) => (
            <li key={f.label}>
              <strong>{f.value}</strong>
              <span>{f.label}</span>
            </li>
          ))}
        </ul>
        <p className="ov-note">Reproduction stylisée, modélisée uniquement en code</p>
      </section>

      <nav className="ov-bar" aria-label="Points de vue">
        {VIEWPOINTS.map((v) => (
          <button
            key={v.id}
            type="button"
            className={`ov-btn${view === v.id ? ' is-on' : ''}`}
            onClick={() => onView(v.id)}
            title={`${v.label} (touche ${v.key})`}
            aria-pressed={view === v.id}
          >
            <Icon name={v.icon} />
            <span>{v.short}</span>
            <kbd>{v.key}</kbd>
          </button>
        ))}
        <span className="ov-sep" aria-hidden="true" />
        <button type="button" className="ov-btn" onClick={onToggleNight} title="Jour / nuit (touche N)" aria-pressed={night}>
          <Icon name={night ? 'dark_mode' : 'light_mode'} />
          <span>{night ? 'Nuit' : 'Jour'}</span>
        </button>
        <button type="button" className={`ov-btn${touring ? ' is-on' : ''}`} onClick={onToggleTour} title="Visite : rotation lente (touche V)" aria-pressed={touring}>
          <Icon name={touring ? 'pause' : '360'} />
          <span>Visite</span>
        </button>
      </nav>

      <p className="ov-help">Glisser : tourner · Molette : zoomer · Clic droit : déplacer</p>
    </>
  );
}
