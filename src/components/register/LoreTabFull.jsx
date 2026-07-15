import { useState } from 'react';
import { Heart, Globe, Compass, Shield, Sun, Disc, Star, Circle, Languages } from 'lucide-react';

const SectionTitle = ({ children, isFirst }) => (
  <div className={`${isFirst ? '' : 'mt-24'} mb-14 border-b-2 border-gray-100 dark:border-gray-800 pb-4`}>
    <h3 className="text-gray-800 dark:text-gray-200 font-extrabold text-[15px] tracking-widest uppercase">
      {children}
    </h3>
  </div>
);

const LANG_CONFIG = {
  es: { icon: Heart,   color: '#ef4444', label: 'ES' },
  en: { icon: Globe,   color: '#3b82f6', label: 'EN' },
  fr: { icon: Compass, color: '#6366f1', label: 'FR' },
  de: { icon: Shield,  color: '#eab308', label: 'DE' },
  it: { icon: Sun,     color: '#22c55e', label: 'IT' },
  ja: { icon: Disc,    color: '#f43f5e', label: 'JA' },
  zh: { icon: Star,    color: '#f97316', label: 'ZH' },
  ko: { icon: Circle,  color: '#a855f7', label: 'KO' }
};

const VERSION_COVERS = {
  'red': { id: 6, name: 'Rojo' },
  'blue': { id: 9, name: 'Azul' },
  'yellow': { id: 25, name: 'Amarillo' },
  'gold': { id: 250, name: 'Oro' },
  'silver': { id: 249, name: 'Plata' },
  'crystal': { id: 245, name: 'Cristal' },
  'ruby': { id: 383, name: 'Rubí' },
  'sapphire': { id: 382, name: 'Zafiro' },
  'emerald': { id: 384, name: 'Esmeralda' },
  'firered': { id: 6, name: 'Rojo Fuego' },
  'leafgreen': { id: 3, name: 'Verde Hoja' },
  'diamond': { id: 483, name: 'Diamante' },
  'pearl': { id: 484, name: 'Perla' },
  'platinum': { id: 487, name: 'Platino' },
  'heartgold': { id: 250, name: 'Oro HeartGold' },
  'soulsilver': { id: 249, name: 'Plata SoulSilver' },
  'black': { id: 643, name: 'Negro' },
  'white': { id: 644, name: 'Blanco' },
  'black-2': { id: 646, name: 'Negro 2' },
  'white-2': { id: 646, name: 'Blanco 2' },
  'x': { id: 716, name: 'X' },
  'y': { id: 717, name: 'Y' },
  'omega-ruby': { id: 383, name: 'Rubí Omega' },
  'alpha-sapphire': { id: 382, name: 'Zafiro Alfa' },
  'sun': { id: 791, name: 'Sol' },
  'moon': { id: 792, name: 'Luna' },
  'ultra-sun': { id: 800, name: 'Ultra Sol' },
  'ultra-moon': { id: 800, name: 'Ultra Luna' },
  'lets-go-pikachu': { id: 25, name: 'Let\'s Go Pikachu' },
  'lets-go-eevee': { id: 133, name: 'Let\'s Go Eevee' },
  'sword': { id: 888, name: 'Espada' },
  'shield': { id: 889, name: 'Escudo' },
  'scarlet': { id: 1007, name: 'Escarlata' },
  'violet': { id: 1008, name: 'Púrpura' }
};

function LoreTabFull({ species }) {
  const [selectedVersion, setSelectedVersion] = useState(null);

  if (!species) return null;

  // Filtrar flavor texts en español o inglés, sin duplicados de texto (como estaba antes)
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
    .reverse();

  const activeEntry = selectedVersion
    ? flavorEntries.find((e) => e.version === selectedVersion)
    : flavorEntries[0];

  return (
    <div className="animate-fadeIn pb-8">
      
      <SectionTitle isFirst>Bitácora de Descubrimientos</SectionTitle>

      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-8 max-w-3xl">
        A lo largo de las distintas regiones y generaciones, los investigadores han documentado diferentes comportamientos y características sobre esta especie. Selecciona un juego para leer su registro.
      </p>

      {/* ── Descripción del Pokémon (Reubicada: Ahora arriba) ── */}
      {activeEntry && (
        <div className="bg-gradient-to-br from-yellow-50/50 to-amber-50/20 dark:from-gray-800/40 dark:to-gray-900/10 p-8 md:p-12 rounded-3xl border-2 border-amber-100/50 dark:border-gray-800/80 shadow-md relative overflow-hidden group mb-10">
          {/* Decorative quote marks */}
          <span className="absolute top-2 left-6 text-8xl font-serif text-amber-200/40 dark:text-gray-700/30 select-none z-0">
            “
          </span>
          <span className="absolute bottom-2 right-6 text-8xl font-serif text-amber-200/40 dark:text-gray-700/30 select-none z-0">
            ”
          </span>
          <div className="relative z-10 text-center max-w-2xl mx-auto">
            <p className="text-lg md:text-xl font-medium leading-relaxed text-gray-800 dark:text-gray-200 italic font-serif mb-6 px-4">
              {activeEntry.text}
            </p>
            <div className="flex items-center justify-center gap-3">
              <div className="w-6 h-px bg-amber-200 dark:bg-gray-600"></div>
              <p className="text-[10px] font-extrabold tracking-widest text-amber-600/80 dark:text-amber-400/80 uppercase">
                Registro Histórico — Pokémon {VERSION_COVERS[activeEntry.version]?.name || activeEntry.version.replace(/-/g, ' ')} {activeEntry.lang === 'en' && '(EN)'}
              </p>
              <div className="w-6 h-px bg-amber-200 dark:bg-gray-600"></div>
            </div>
          </div>
        </div>
      )}

      {/* ── Grid de versiones estilo cartuchos con portadas ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-10">
        {flavorEntries.slice(0, 16).map((entry) => {
          const cover = VERSION_COVERS[entry.version] || { id: 25, name: entry.version.replace(/-/g, ' ') };
          const imgUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${cover.id}.png`;
          const gifUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${cover.id}.gif`;
          const isActive = activeEntry?.version === entry.version;

          // Obtener los idiomas únicos disponibles para esta versión en específico
          const availableLangs = (species.flavor_text_entries ?? [])
            .filter(e => e.version.name === entry.version)
            .map(e => e.language.name)
            .filter((value, idx, self) => self.indexOf(value) === idx)
            .slice(0, 5); // Limitar a las primeras 5 banderas para que quepan
          
          return (
            <button
              key={entry.version}
              onClick={() => setSelectedVersion(entry.version)}
              className={`relative overflow-hidden p-4 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-300 group shadow-sm h-40 ${
                isActive 
                  ? 'bg-gray-100 dark:bg-gray-800 border-gray-800 dark:border-gray-100 scale-105 ring-4 ring-gray-200 dark:ring-gray-700' 
                  : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-md'
              }`}
            >
              {/* Lengueta de idiomas (se despliega en hover) */}
              <div className="absolute top-0 left-0 right-0 h-6 bg-gray-100/90 dark:bg-gray-800/90 border-b border-gray-200 dark:border-gray-700 flex items-center justify-center gap-1.5 transition-transform duration-300 transform -translate-y-full group-hover:translate-y-0 z-20">
                {availableLangs.map(lang => {
                  const cfg = LANG_CONFIG[lang] || { icon: Languages, color: '#9ca3af', label: lang.toUpperCase() };
                  const IconComponent = cfg.icon;
                  return (
                    <span key={lang} title={cfg.label} className="flex items-center justify-center">
                      <IconComponent size={10} style={{ color: cfg.color }} strokeWidth={3} />
                    </span>
                  );
                })}
              </div>

              {/* Pokémon de Portada (Estática y Animación Showdown) - Agrandados a w-20 h-20 */}
              <div className="w-20 h-20 mb-2 flex items-center justify-center relative">
                <img 
                  src={imgUrl} 
                  alt={cover.name} 
                  className={`w-full h-full object-contain absolute transition-opacity duration-300 ${
                    isActive ? 'opacity-0 scale-110' : 'opacity-100 group-hover:opacity-0 scale-100 filter grayscale opacity-60'
                  }`}
                  loading="lazy"
                />
                <img 
                  src={gifUrl} 
                  alt={`${cover.name} animado`} 
                  className={`w-full h-full object-contain absolute transition-opacity duration-300 ${
                    isActive ? 'opacity-100 scale-110' : 'opacity-0 group-hover:opacity-100 scale-100'
                  }`}
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = imgUrl; // fallback
                  }}
                />
              </div>
              
              {/* Nombre del Juego */}
              <span className={`text-[10px] font-black uppercase tracking-wider text-center line-clamp-2 mt-auto z-10 ${
                isActive 
                  ? 'text-gray-900 dark:text-white font-extrabold' 
                  : 'text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300'
              }`}>
                Pokémon {cover.name}
              </span>
            </button>
          );
        })}
      </div>

    </div>
  );
}

export default LoreTabFull;
