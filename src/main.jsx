import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import './index.css';
import App from './App.jsx';
import PokemonRegister from './screens/PokemonRegister.jsx';

/**
 * RegisterRoute — Wrapper que extrae el state de React Router
 * y lo pasa como props a PokemonRegister.
 */
function RegisterRoute() {
  const { state } = useLocation();
  if (!state?.pokemon) {
    // Si alguien navega directo a /pokemon/:id sin state, redirigir al home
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

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"                element={<App />} />
          <Route path="/pokemon/:id"     element={<RegisterRoute />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
