import { useState } from 'react';

/**
 * LoreTab — Tab "Lore" de la ficha técnica.
 * Muestra la descripción Pokédex (flavor text), taxonomía y datos de crianza.
 *
 * @param {{ species: Object | null }} props
 */
function LoreTab({ species }) {
  const [selectedVersion, setSelectedVersion] = useState(null);

  if (!species) {
    return (
      <div className="lore-tab lore-tab--empty">
        <p>Cargando datos de lore…</p>
      </div>
    );
  }

  // Filtrar flavor texts en español o inglés, sin duplicados de texto
  const flavorEntries = (species.flavor_text_entries ?? [])
    .filter((e) => e.language.name === 'es' || e.language.name === 'en')
    .reduce((acc, entry) => {
      const clean = entry.flavor_text.replace(/[\n\f\r]/g, ' ').trim();
      const key   = entry.version.name;
      if (!acc.find((e) => e.version === key)) {
        acc.push({ version: key, text: clean, lang: entry.language.name });
      }
      return acc;
    }, [])
    .reverse(); // más recientes primero

  const activeEntry = selectedVersion
    ? flavorEntries.find((e) => e.version === selectedVersion)
    : flavorEntries[0];

  // Datos de crianza
  const genderRatio = species.gender_rate;
  let genderText = '—';
  if (genderRatio === -1) genderText = 'Sin género';
  else if (genderRatio === 0) genderText = '100% ♂';
  else if (genderRatio === 8) genderText = '100% ♀';
  else {
    const female = (genderRatio / 8) * 100;
    genderText   = `♂ ${100 - female}% / ♀ ${female}%`;
  }

  const eggGroups = (species.egg_groups ?? [])
    .map((g) => g.name.replace(/-/g, ' '))
    .join(', ');

  const growthRate  = species.growth_rate?.name?.replace(/-/g, ' ') ?? '—';
  const captureRate = species.capture_rate ?? '—';
  const happiness   = species.base_happiness ?? '—';
  const hatchSteps  = species.hatch_counter != null
    ? `${species.hatch_counter * 255} pasos`
    : '—';

  const isLegendary = species.is_legendary;
  const isMythical  = species.is_mythical;
  const isBaby      = species.is_baby;

  return (
    <div className="lore-tab">

      {/* ── Selector de versión ─────────────────────────────────────── */}
      {flavorEntries.length > 0 && (
        <section className="register-section">
          <h3 className="register-section__title">Descripción Pokédex (Por Versión de Juego)</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '1rem', marginTop: '-0.5rem' }}>
            Selecciona la edición del juego para leer el registro correspondiente.
          </p>

          <div className="version-selector">
            {flavorEntries.slice(0, 8).map((entry) => {
              // Formatear el nombre para que se vea más amigable
              const formattedVersion = entry.version
                .split('-')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
                
              return (
                <button
                  key={entry.version}
                  className={`version-btn ${activeEntry?.version === entry.version ? 'version-btn--active' : ''}`}
                  onClick={() => setSelectedVersion(entry.version)}
                >
                  {formattedVersion}
                </button>
              );
            })}
          </div>

          {activeEntry && (
            <blockquote className="flavor-text">
              <p>"{activeEntry.text}"</p>
              <footer>
                — <cite>Pokémon {activeEntry.version.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</cite>
                {activeEntry.lang === 'en' && <span className="flavor-text__lang"> (EN)</span>}
              </footer>
            </blockquote>
          )}
        </section>
      )}

      {/* ── Taxonomía ────────────────────────────────────────────────── */}
      <section className="register-section">
        <h3 className="register-section__title">Taxonomía</h3>
        <div className="lore-grid">
          <div className="lore-item">
            <span className="lore-item__label">Color</span>
            <span className="lore-item__value">{species.color?.name ?? '—'}</span>
          </div>
          <div className="lore-item">
            <span className="lore-item__label">Forma</span>
            <span className="lore-item__value">{species.shape?.name ?? '—'}</span>
          </div>
          <div className="lore-item">
            <span className="lore-item__label">Hábitat</span>
            <span className="lore-item__value">{species.habitat?.name ?? '—'}</span>
          </div>
          <div className="lore-item">
            <span className="lore-item__label">Generación</span>
            <span className="lore-item__value">{species.generation?.name?.replace('generation-', '').toUpperCase() ?? '—'}</span>
          </div>
        </div>

        {/* Flags especiales */}
        <div className="flags-row">
          {isLegendary && <span className="flag flag--legendary">⭐ Legendario</span>}
          {isMythical  && <span className="flag flag--mythical">✨ Mítico</span>}
          {isBaby      && <span className="flag flag--baby">🍼 Bebé</span>}
        </div>
      </section>

      {/* ── Crianza ─────────────────────────────────────────────────── */}
      <section className="register-section">
        <h3 className="register-section__title">Crianza</h3>
        <div className="lore-grid">
          <div className="lore-item">
            <span className="lore-item__label">Grupos de huevo</span>
            <span className="lore-item__value">{eggGroups || '—'}</span>
          </div>
          <div className="lore-item">
            <span className="lore-item__label">Género</span>
            <span className="lore-item__value">{genderText}</span>
          </div>
          <div className="lore-item">
            <span className="lore-item__label">Eclosión</span>
            <span className="lore-item__value">{hatchSteps}</span>
          </div>
          <div className="lore-item">
            <span className="lore-item__label">Curva EXP</span>
            <span className="lore-item__value">{growthRate}</span>
          </div>
          <div className="lore-item">
            <span className="lore-item__label">Tasa de captura</span>
            <span className="lore-item__value">{captureRate}</span>
          </div>
          <div className="lore-item">
            <span className="lore-item__label">Felicidad base</span>
            <span className="lore-item__value">{happiness}</span>
          </div>
        </div>
      </section>

    </div>
  );
}

export default LoreTab;
