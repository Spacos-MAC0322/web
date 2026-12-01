// src/components/AuthProvider.jsx
import { AuthContext, useAuthState } from '../hooks/useAuth';
import { FavoritesContext, useFavoritesState } from '../hooks/useFavorites';
import { VisitedContext, useVisitedState } from '../hooks/useVisited';

function FavoritesProvider({ children }) {
  const favorites = useFavoritesState();
  return <FavoritesContext value={favorites}>{children}</FavoritesContext>;
}

function VisitedProvider({ children }) {
  const visited = useVisitedState();
  return <VisitedContext value={visited}>{children}</VisitedContext>;
}

// Um único estado de autenticação, favoritos e destinos visitados para todo o app (página
// de login, Navbar, rotas privadas, botões dos cards e página Salvos).
export default function AuthProvider({ children }) {
  const auth = useAuthState();
  return (
    <AuthContext value={auth}>
      <FavoritesProvider>
        <VisitedProvider>{children}</VisitedProvider>
      </FavoritesProvider>
    </AuthContext>
  );
}
