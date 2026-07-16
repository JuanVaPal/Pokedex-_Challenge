import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Catalog from './screens/Catalog';
import PokemonRegister from './screens/PokemonRegister';
import { useTheme } from './context/ThemeContext';
import './index.css';

function RegisterRoute() {
  const { state } = useLocation();
  if (!state?.pokemon) {
    window.location.href = '/';
    return null;
  }
  return (
    <PokemonRegister
      pokemon={state.pokemon}
      pokemonList={state.pokemonList ?? []}
      currentIndex={state.currentIndex ?? 0}
    />
  );
}

function App() {
  const { theme } = useTheme();

  return (
    <div className={`app-root ${theme}`}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/pokemon/:id" element={<RegisterRoute />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;

