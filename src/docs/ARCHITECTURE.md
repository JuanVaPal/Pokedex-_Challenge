# Pokédex Challenge — Documentación de Arquitectura

> Documento vivo. Se actualiza con cada iteración del proyecto.
> Última actualización: Día 3.

---

## Índice

1. [Stack Tecnológico](#1-stack-tecnológico)
2. [Estructura de Archivos](#2-estructura-de-archivos)
3. [Capa de Servicios — Api.js](#3-capa-de-servicios--apijs)
4. [Sistema de Caché — cacheManager.js](#4-sistema-de-caché--cachemanagerjs)
5. [Hooks Personalizados](#5-hooks-personalizados)
6. [Sistema de Layout Estandarizado](#6-sistema-de-layout-estandarizado)
7. [Pantalla Principal — Home (App.jsx)](#7-pantalla-principal--home-appjsx)
8. [Pantalla de Detalle — PokemonRegister](#8-pantalla-de-detalle--pokemonregister)
9. [Navegación — React Router DOM](#9-navegación--react-router-dom)
10. [Sistema de Diseño — index.css](#10-sistema-de-diseño--indexcss)
11. [Decisiones Técnicas Clave](#11-decisiones-técnicas-clave)

---

## 1. Stack Tecnológico

| Tecnología | Versión | Rol |
|---|---|---|
| React | 18 | UI, Componentes funcionales y Hooks |
| Vite | Latest | Build tool y dev server |
| JavaScript | ES6+ | Lenguaje principal |
| React Router DOM | 6 | Navegación entre pantallas (SPA) |
| PokéAPI | v2 | Fuente de datos (REST, sin auth) |
| LocalStorage | Browser API | Caché persistente con TTL |
| CSS Vanilla | — | Estilos (sin frameworks) |

---

## 2. Estructura de Archivos

```
src/
├── components/
│   ├── layout/
│   │   ├── TopBar.jsx              # Barra superior nivel 1
│   │   ├── TopBarSecondLevel.jsx   # Barra superior nivel 2
│   │   └── Footer.jsx              # Pie de página
│   ├── register/
│   │   ├── InfoTab.jsx             # Tab Información
│   │   ├── EvolutionTab.jsx        # Tab Evolución (timer + animación)
│   │   └── LoreTab.jsx             # Tab Lore
│   ├── shared/
│   │   └── TypeBadge.jsx           # Badge de tipo reutilizable
│   └── PokemonCard.jsx             # Tarjeta del grid principal
├── hooks/
│   ├── usePokemons.js              # Lista paginada con caché
│   └── usePokemonRegister.js       # Datos de detalle con caché
├── screens/
│   └── PokemonRegister.jsx         # Pantalla de ficha técnica
├── services/
│   └── Api.js                      # Capa de servicios (fetch nativo)
├── utils/
│   └── cacheManager.js             # Caché con TTL en LocalStorage
├── App.jsx                         # Pantalla principal (Home)
├── main.jsx                        # Entry point con BrowserRouter
└── index.css                       # Design system global
```

---

## 3. Capa de Servicios — `Api.js`

**Ubicación:** `src/services/Api.js`

### Principios
- Usa únicamente `fetch` nativo de browser (sin dependencias externas)
- Cada función valida `response.ok` y lanza `Error` descriptivo si falla
- Bloque `try/catch` obligatorio con `console.error` + re-lanza el error

### Funciones exportadas

| Función | Endpoint | Descripción |
|---|---|---|
| `getPokemonList(limit, offset)` | `GET /pokemon?limit=&offset=` | Lista paginada (nombre + URL) |
| `getPokemonDetails(url)` | `GET /pokemon/{id}` | Detalles completos de un Pokémon |
| `getPokemonSpecies(url)` | `GET /pokemon-species/{id}` | Lore, crianza y URL de cadena evolutiva |
| `getEvolutionChain(url)` | `GET /evolution-chain/{id}` | Árbol evolutivo completo |

---

## 4. Sistema de Caché — `cacheManager.js`

**Ubicación:** `src/utils/cacheManager.js`

### Diseño
- Almacena en `localStorage` con estructura `{ timestamp: number, data: any }`
- **TTL**: 24 horas. Al recuperar, valida `Date.now() - entry.timestamp > TTL_MS`
- Si expiró o es inválido: elimina la entrada y devuelve `null`

### Manejo de errores críticos

| Error | Manejo |
|---|---|
| `QuotaExceededError` (storage lleno) | Capturado por `error.name`, warning en consola, la app continúa sin caché |
| `JSON.parse` corrupto | `try/catch` individual, elimina entrada y devuelve `null` |
| Estructura inválida | Valida `timestamp` y `data` antes de usar |

### API pública

```js
setCache(key: string, value: any): void
getCache(key: string): any | null
removeCache(key: string): void
```

### Claves de caché usadas

| Clave | Contenido |
|---|---|
| `pokemon_list_{limit}_{offset}` | Respuesta de `getPokemonList` |
| `pokemon_detail_{name}` | Respuesta de `getPokemonDetails` |
| `pokemon_species_{id}` | Respuesta de `getPokemonSpecies` |
| `evo_chain_{chainId}` | Respuesta de `getEvolutionChain` |

---

## 5. Hooks Personalizados

### `usePokemons` — `src/hooks/usePokemons.js`

Gestiona la lista paginada del grid principal.

**Estados internos:**
- `pokemonList: Object[]` — array de detalles completos
- `loading: boolean`
- `error: string | null`
- `offset: number` — paginación (múltiplo de `LIMIT = 20`)
- `totalCount: number` — total de Pokémon disponibles

**Estrategia de fetch:**
1. Consulta caché (`pokemon_list_{limit}_{offset}`)
2. Si no hay hit → `getPokemonList` → guarda en caché
3. Para cada resultado, consulta caché (`pokemon_detail_{name}`)
4. Si no hay hit → `getPokemonDetails(url)` → guarda en caché
5. `Promise.all` para los detalles en paralelo

**API pública:**
```js
{ pokemonList, loading, error, currentPage, totalPages, nextPage, prevPage }
```

**Guardianes:**
- `nextPage`: no avanza si `next >= totalCount`
- `prevPage`: `Math.max(0, prev - LIMIT)` — nunca offset negativo

---

### `usePokemonRegister` — `src/hooks/usePokemonRegister.js`

Carga datos adicionales para la pantalla de detalle.

**Flujo:**
```
pokemon.species.url
    → getPokemonSpecies()        → caché: pokemon_species_{id}
    → species.evolution_chain.url
        → getEvolutionChain()    → caché: evo_chain_{chainId}
        → parseEvolutionChain()  → árbol aplanado en array
        → Promise.all(steps.map → getPokemonDetails()) → sprites
```

**`parseEvolutionChain(chain)`:** función interna que aplana el árbol recursivo de PokéAPI en un array lineal de pasos: `[{ name, speciesUrl, evolutionDetails[], sprite }]`

**Cleanup:** usa la variable `cancelled` para evitar `setState` en componente desmontado.

**API pública:**
```js
{ species, evolutionSteps, loading, error }
```

---

## 6. Sistema de Layout Estandarizado

### Filosofía
Cada pantalla **declara únicamente los elementos que necesita**. Los props no declarados simplemente no se renderizan. Esto evita componentes de layout con lógica condicional mezclada con lógica de negocio.

### `TopBar` — Nivel 1

```jsx
// Pantalla principal
<TopBar showLogo title="Pokédex" />

// Pantalla de detalle (sin logo)
<TopBar title="Pokédex" />
```

| Prop | Tipo | Descripción |
|---|---|---|
| `showLogo` | `boolean` | Muestra el ícono ◓ de la app |
| `title` | `string \| false` | Título principal en gradiente |
| `actions` | `ReactNode` | Slot para botones adicionales |

### `TopBarSecondLevel` — Nivel 2

```jsx
<TopBarSecondLevel
  breadcrumb={[
    { label: 'Inicio', onClick: goHome },
    { label: 'Bulbasaur' }           // Sin onClick = no es clicable
  ]}
  registerNavigator={{
    label: '#001',
    onPrev, onNext,
    hasPrev: false,
    hasNext: true
  }}
/>
```

| Prop | Tipo | Descripción |
|---|---|---|
| `breadcrumb` | `Array<{label, onClick?}>` | Ruta de navegación. El último ítem es `aria-current="page"` |
| `registerNavigator` | `Object \| false` | Flechas ‹/› para navegar entre registros |

### `Footer`

```jsx
// Pantalla principal
<Footer showVersion showApiCredit />

// Pantalla de detalle
<Footer showApiCredit />
```

| Prop | Tipo | Descripción |
|---|---|---|
| `showVersion` | `boolean` | Muestra versión de la app |
| `showApiCredit` | `boolean` | Link a PokéAPI |
| `children` | `ReactNode` | Slot para contenido extra |

---

## 7. Pantalla Principal — Home (`App.jsx`)

**Responsabilidades:**
- Consume `usePokemons` para lista paginada
- Declara `TopBar` con logo y título
- Renderiza el grid CSS (`pokemon-grid`) con `PokemonCard`
- Al clic en una tarjeta, navega a `/pokemon/:id` pasando el objeto completo y el contexto de la lista en `location.state`
- Declara `Footer` con versión y crédito

**Navegación al detalle:**
```js
navigate(`/pokemon/${pokemon.id}`, {
  state: { pokemon, pokemonList, currentIndex }
});
```
Se pasa el `pokemonList` completo para que `PokemonRegister` pueda ofrecer navegación prev/next dentro de la misma página cargada.

---

## 8. Pantalla de Detalle — `PokemonRegister`

**Ubicación:** `src/screens/PokemonRegister.jsx`

### Estructura visual

```
TopBar (logo + título)
TopBarSecondLevel (breadcrumb: Inicio > NombrePokémon | navigator: ‹ #001 ›)
─────────────────────────────────────────────────────
        🖼️ Sprite 3D flotante (animación float + glow)
─────────────────────────────────────────────────────
register-sheet (tarjeta redondeada)
  header: #001  Bulbasaur
  tabs: [ Información | Evolución | Lore ]
  tab-content:
    InfoTab / EvolutionTab / LoreTab
─────────────────────────────────────────────────────
Footer (crédito API)
```

### Sprite 3D flotante
- Usa `official-artwork` (arte HD de PokéAPI)
- Animación CSS `@keyframes float`: bobbing suave de 14px cada 3s
- Glow radial bajo el sprite simula sombra de terreno
- `margin-bottom: -60px` hace que "se siente" sobre la ficha
- Al cambiar de tab (especialmente Evolución), el sprite hace crossfade con `opacity` + `translateY` en 300ms

### Tabs

| Tab | Componente | Contenido |
|---|---|---|
| Información | `InfoTab` | Físico (altura/peso/exp/clasificación), 6 stats con barras, habilidades, movimientos level-up |
| Evolución | `EvolutionTab` | Árbol evolutivo, condiciones, sprite 3D cambia automáticamente cada 2.5s |
| Lore | `LoreTab` | Descripción Pokédex por versión (selector), taxonomía, flags, crianza |

### Stat Bars (InfoTab)
- Ancho dinámico: `width = (base_stat / 255) * 100 %`
- Color único por stat (HP=verde, ATQ=naranja, DEF=azul, SP.ATQ=rosa, SP.DEF=cyan, VEL=amarillo)
- Transición CSS `0.6s cubic-bezier` al montar

### Movimientos (InfoTab)
- Filtra solo movimientos `level-up` con `level_learned_at > 0`
- Ordena por nivel ascendente
- Limita a los primeros 20 para no saturar la UI

---

## 9. Navegación — React Router DOM

**Motivo de implementación:** React Router DOM fue elegido sobre navegación por estado puro por las siguientes razones:

1. **URLs reales** — `/pokemon/1` permite compartir links directos a fichas
2. **Botón atrás del navegador** — funciona de forma nativa sin implementación adicional
3. **Historial de sesión** — el usuario puede navegar hacia adelante/atrás entre fichas visitadas
4. **Estándar de industria** — en una prueba técnica, demuestra conocimiento de la librería más usada en el ecosistema React
5. **Escalabilidad** — agregar nuevas rutas (tipos, generaciones, etc.) es trivial

**Estructura de rutas:**

```jsx
<BrowserRouter>
  <Routes>
    <Route path="/"            element={<App />} />
    <Route path="/pokemon/:id" element={<RegisterRoute />} />
  </Routes>
</BrowserRouter>
```

**`RegisterRoute`** (en `main.jsx`): extrae `location.state` y lo pasa como props a `PokemonRegister`. Si alguien navega a `/pokemon/1` directamente (sin state, e.g., después de un hard refresh), redirige al home en lugar de crashear.

**Paso de datos via `location.state`:** en lugar de re-fetchear el objeto Pokémon al navegar, se pasa en el state de navegación. El dato ya está en el hook y en caché, por lo que no se hace una llamada extra.

---

## 10. Sistema de Diseño — `index.css`

Archivo único de estilos globales. **Sin CSS Modules ni Tailwind** por requerimiento del stack.

### Custom Properties (`:root`)

| Variable | Uso |
|---|---|
| `--color-bg` | Fondo principal (`#0f0f1a`) |
| `--color-surface` | Superficies de tarjetas |
| `--color-surface-2` | Superficies secundarias |
| `--color-border` | Bordes |
| `--color-accent` | Color de acento (rojo `#e63946`) |
| `--color-accent-glow` | Versión semitransparente del acento |
| `--color-text` / `--color-text-muted` | Texto principal / secundario |
| `--type-{name}` | Color por tipo de Pokémon (18 tipos) |

### Convención de clases
Sigue metodología **BEM** (`bloque__elemento--modificador`):
- `.pokemon-card`, `.pokemon-card__sprite`, `.pokemon-card--selected`
- `.topbar`, `.topbar__title`, `.topbar__left`
- `.tab-btn`, `.tab-btn--active`

### Secciones del archivo
1. Reset & Base (líneas 1–57)
2. Layout: `.app`, `.app-header` (58–87)
3. Grid: `.pokemon-grid` (89–95)
4. PokemonCard (97–227)
5. Feedback states: `.loader`, `.error-box` (229–268)
6. Paginación (270–330)
7. **[DÍA 3]** Layout system: TopBar, Footer (332+)
8. **[DÍA 3]** PokemonRegister, Hero, Sheet, Tabs (continúa)
9. **[DÍA 3]** InfoTab, EvolutionTab, LoreTab (continúa)
10. **[DÍA 3]** Responsive `@media (max-width: 600px)` (fin)

---

## 11. Decisiones Técnicas Clave

| Decisión | Alternativa considerada | Justificación |
|---|---|---|
| `fetch` nativo sin axios | axios | Requisito explícito de la prueba: sin dependencias externas para HTTP |
| Caché en LocalStorage | React Query / SWR | Requisito explícito: implementar caché propia con TTL |
| React Router DOM | Estado React puro | URLs reales, botón atrás nativo, estándar de industria, escalabilidad |
| `location.state` para pasar datos | Re-fetch en `/pokemon/:id` | Reutiliza datos ya cargados y en caché; 0 requests adicionales al navegar |
| `hidden` attr para tabs | Condicional `&&` | Mantiene los 3 tabs montados; EvolutionTab conserva su timer sin destruirse |
| `Promise.all` paralelo | Fetch secuencial | 20x más rápido en la carga del grid (20 requests en paralelo vs en serie) |
| `parseEvolutionChain` recursivo | Librería de árboles | El árbol de PokéAPI es un árbol n-ario simple; solución propia de ~15 líneas |
| CSS Vanilla + BEM | Tailwind / CSS Modules | Requisito del stack; BEM provee la semántica y estructura que Modules daría |
