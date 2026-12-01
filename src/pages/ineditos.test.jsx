import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, AuthStatus } from '../hooks/useAuth';
import { VisitedContext } from '../hooks/useVisited';
import { fetchDiscoverPlaces, fetchFilterOptions, fetchPlacesInBounds } from '../services/places';
import Descobrir from './Descobrir';
import Explorar from './Explorar';

vi.mock('../services/places', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchPlacesInBounds: vi.fn(),
  fetchDiscoverPlaces: vi.fn(),
  fetchNearbyPlaces: vi.fn(),
  fetchFilterOptions: vi.fn(),
}));

const LOGGED_IN = { user: { id: 'u1' }, status: AuthStatus.AUTHENTICATED, isAuthenticated: true };
const ANONYMOUS = { user: null, status: AuthStatus.ANONYMOUS, isAuthenticated: false };
const MUSEU = { id: 'museu', name: 'Museu do Bairro', category: 'Museu', position: [-23.55, -46.63] };
const TEATRO = { id: 'teatro', name: 'Teatro da Vila', category: 'Teatro', position: [-23.56, -46.64] };

function Location() {
  const location = useLocation();
  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
}

function renderAt(path, { auth = LOGGED_IN, visitedIds = [] } = {}) {
  // Mesmo formato de useVisitedState: o botão "Já visitei" dos cards usa o resto.
  const visited = {
    visited: visitedIds.map((id) => ({ id })),
    status: 'success',
    error: null,
    isAuthenticated: auth.isAuthenticated,
    authStatus: auth.status,
    isVisited: (id) => visitedIds.includes(id),
    isPending: () => false,
    toggleVisited: vi.fn(),
    retry: vi.fn(),
  };
  return render(
    <AuthContext value={auth}>
      <VisitedContext value={visited}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/" element={<Descobrir />} />
            <Route path="/explorar" element={<Explorar />} />
          </Routes>
          <Location />
        </MemoryRouter>
      </VisitedContext>
    </AuthContext>,
  );
}

function hideSwitch() {
  return screen.getByRole('switch', { name: 'Ocultar locais já visitados' });
}

beforeEach(() => {
  // O jsdom não calcula layout; com tamanho, o mapa informa a área visível e consulta.
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(600);
  fetchPlacesInBounds.mockResolvedValue([MUSEU, TEATRO]);
  fetchFilterOptions.mockResolvedValue({ groups: [], pricedPlaces: 0 });
  fetchDiscoverPlaces.mockResolvedValue([MUSEU, TEATRO]);
});

describe('Explorar: ocultar locais já visitados (#57)', () => {
  it('liga o filtro, guarda na URL e pede ao backend para ocultar', async () => {
    renderAt('/explorar');
    expect(hideSwitch()).toHaveAttribute('aria-checked', 'false');

    await userEvent.click(hideSwitch());

    expect(hideSwitch()).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('location')).toHaveTextContent('/explorar?ineditos=1');
    await waitFor(() =>
      expect(fetchPlacesInBounds.mock.calls.at(-1)[1].filters.hideVisited).toBe(true),
    );
    expect(screen.getByRole('button', { name: 'Filtros (1)' })).toBeInTheDocument();
  });

  it('esconde na hora da lista um lugar já visitado, mesmo antes do backend', async () => {
    renderAt('/explorar?ineditos=1', { visitedIds: ['museu'] });
    // Os pinos do mapa usam o atributo title, que getByText não lê: isto é a lista.
    expect(await screen.findByText('Teatro da Vila')).toBeInTheDocument();
    expect(screen.queryByText('Museu do Bairro')).not.toBeInTheDocument();
    expect(screen.queryByTitle('Museu do Bairro')).not.toBeInTheDocument();
    expect(screen.getByTitle('Teatro da Vila')).toBeInTheDocument();
    expect(hideSwitch()).toHaveAccessibleDescription('1 lugar visitado fica de fora.');
  });

  it('sem o filtro, os visitados continuam aparecendo', async () => {
    renderAt('/explorar', { visitedIds: ['museu'] });
    expect(await screen.findByText('Museu do Bairro')).toBeInTheDocument();
    expect(screen.getByTitle('Museu do Bairro')).toBeInTheDocument();
  });

  it('sem login, não mostra a chave e ignora ?ineditos=1', async () => {
    renderAt('/explorar?ineditos=1', { auth: ANONYMOUS });
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    await waitFor(() => expect(fetchPlacesInBounds).toHaveBeenCalled());
    expect(fetchPlacesInBounds.mock.calls.at(-1)[1].filters.hideVisited).toBe(false);
    expect(screen.getByRole('button', { name: 'Filtros' })).toBeInTheDocument();
  });
});

describe('Descobrir: ocultar locais já visitados (#57)', () => {
  it('liga a chave no Fora do óbvio e consulta só os inéditos', async () => {
    renderAt('/');
    await screen.findByText('Museu do Bairro');
    expect(fetchDiscoverPlaces).toHaveBeenLastCalledWith({
      signal: expect.any(AbortSignal),
      hideVisited: false,
    });

    await userEvent.click(hideSwitch());

    expect(screen.getByTestId('location')).toHaveTextContent('/?ineditos=1');
    await waitFor(() =>
      expect(fetchDiscoverPlaces).toHaveBeenLastCalledWith({
        signal: expect.any(AbortSignal),
        hideVisited: true,
      }),
    );
  });

  it('esconde na hora os visitados e avisa quando todos foram visitados', async () => {
    renderAt('/?ineditos=1', { visitedIds: ['museu', 'teatro'] });
    expect(await screen.findByText(/Você já visitou todos os espaços desta seleção/)).toBeInTheDocument();
    expect(screen.queryByText('Museu do Bairro')).not.toBeInTheDocument();
  });

  it('a busca leva o filtro para a Explorar', async () => {
    renderAt('/?ineditos=1');
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar espaços culturais por nome, bairro ou região' }),
      'museu',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/explorar?q=museu&ineditos=1');
    expect(hideSwitch()).toHaveAttribute('aria-checked', 'true');
  });

  it('sem login, não mostra a chave nem oculta nada', async () => {
    renderAt('/?ineditos=1', { auth: ANONYMOUS, visitedIds: ['museu'] });
    expect(await screen.findByText('Museu do Bairro')).toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(fetchDiscoverPlaces).toHaveBeenLastCalledWith({
      signal: expect.any(AbortSignal),
      hideVisited: false,
    });
  });
});
