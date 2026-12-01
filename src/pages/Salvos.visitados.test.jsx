import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, AuthStatus } from '../hooks/useAuth';
import { FavoritesContext, useFavoritesState } from '../hooks/useFavorites';
import { VisitedContext, useVisitedState } from '../hooks/useVisited';
import { ApiError, ApiErrorKind } from '../services/api';
import { fetchFavorites } from '../services/favorites';
import { addVisitedPlace, fetchVisited, removeVisitedPlace } from '../services/visited';
import Salvos from './Salvos';

vi.mock('../services/favorites', () => ({
  fetchFavorites: vi.fn(),
  addFavoritePlace: vi.fn(),
  removeFavoritePlace: vi.fn(),
}));
vi.mock('../services/visited', () => ({
  fetchVisited: vi.fn(),
  addVisitedPlace: vi.fn(),
  removeVisitedPlace: vi.fn(),
}));

const LOGGED_IN = { user: { id: 'u1' }, status: AuthStatus.AUTHENTICATED, isAuthenticated: true };
const FAVORITE = { id: 'fav', name: 'Centro Cultural São Paulo', category: 'Centro Cultural', badges: {} };
const TEATRO = {
  id: 'teatro',
  name: 'Teatro Oficina',
  category: 'Teatro',
  badges: {},
  visitedAt: '2026-11-28T15:00:00Z',
};
const MUSEU = {
  id: 'museu',
  name: 'Museu Afro Brasil',
  category: 'Museu',
  badges: {},
  visitedAt: '2026-11-01T02:30:00Z',
};

function Providers({ children }) {
  const favorites = useFavoritesState();
  const visited = useVisitedState();
  return (
    <FavoritesContext value={favorites}>
      <VisitedContext value={visited}>{children}</VisitedContext>
    </FavoritesContext>
  );
}

function CurrentSearch() {
  return <div data-testid="search">{useLocation().search}</div>;
}

function renderSalvos(path = '/salvos') {
  return render(
    <AuthContext value={LOGGED_IN}>
      <Providers>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/salvos" element={<Salvos />} />
            <Route path="/explorar" element={<p>Página Explorar</p>} />
          </Routes>
          <CurrentSearch />
        </MemoryRouter>
      </Providers>
    </AuthContext>,
  );
}

function tab(name) {
  return screen.getByRole('tab', { name });
}

beforeEach(() => {
  fetchFavorites.mockResolvedValue([FAVORITE]);
  fetchVisited.mockResolvedValue([TEATRO, MUSEU]);
});

describe('página Salvos: abas', () => {
  it('abre em Meus Favoritos, com o título Salvos', async () => {
    renderSalvos();
    expect(screen.getByRole('heading', { level: 1, name: 'Salvos' })).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Espaços salvos' })).toBeInTheDocument();
    expect(tab('Meus Favoritos')).toHaveAttribute('aria-selected', 'true');
    expect(tab('Destinos Visitados')).toHaveAttribute('aria-selected', 'false');

    const panel = screen.getByRole('tabpanel', { name: 'Meus Favoritos' });
    expect(await within(panel).findByRole('list', { name: 'Espaços culturais favoritos' })).toBeInTheDocument();
  });

  it('troca para Destinos Visitados e guarda a aba na URL', async () => {
    renderSalvos();
    await userEvent.click(tab('Destinos Visitados'));

    expect(tab('Destinos Visitados')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('search')).toHaveTextContent('?aba=visitados');
    const panel = screen.getByRole('tabpanel', { name: 'Destinos Visitados' });
    const list = await within(panel).findByRole('list', { name: 'Destinos visitados' });
    const items = within(list).getAllByRole('listitem');
    expect(items.map((item) => within(item).getByRole('heading').textContent)).toEqual([
      'Teatro Oficina',
      'Museu Afro Brasil',
    ]);
    expect(items[0]).toHaveTextContent('Visitado em 28 de novembro de 2026');
    // 01/11 às 02:30 UTC ainda é 31/10 em São Paulo.
    expect(items[1]).toHaveTextContent('Visitado em 31 de outubro de 2026');

    await userEvent.click(tab('Meus Favoritos'));
    expect(screen.getByTestId('search')).toBeEmptyDOMElement();
  });

  it('abre direto na aba pelo link /salvos?aba=visitados', async () => {
    renderSalvos('/salvos?aba=visitados');
    expect(tab('Destinos Visitados')).toHaveAttribute('aria-selected', 'true');
    expect(await screen.findByText('Visitado em 28 de novembro de 2026')).toBeInTheDocument();
  });

  it('ignora uma aba desconhecida na URL', () => {
    renderSalvos('/salvos?aba=outra');
    expect(tab('Meus Favoritos')).toHaveAttribute('aria-selected', 'true');
  });

  it('navega entre as abas pelo teclado e só a aba ativa entra no Tab', async () => {
    renderSalvos();
    expect(tab('Meus Favoritos')).toHaveAttribute('tabindex', '0');
    expect(tab('Destinos Visitados')).toHaveAttribute('tabindex', '-1');

    tab('Meus Favoritos').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(tab('Destinos Visitados')).toHaveFocus();
    expect(tab('Destinos Visitados')).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowRight}');
    expect(tab('Meus Favoritos')).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(tab('Destinos Visitados')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(tab('Meus Favoritos')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(tab('Destinos Visitados')).toHaveFocus();
  });
});

describe('página Salvos: Destinos Visitados', () => {
  it('convida a marcar o primeiro destino quando não há nenhum', async () => {
    fetchVisited.mockResolvedValue([]);
    renderSalvos('/salvos?aba=visitados');
    expect(
      await screen.findByRole('heading', { name: 'Você ainda não marcou nenhum destino como visitado' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Explorar espaços' }));
    expect(screen.getByText('Página Explorar')).toBeInTheDocument();
  });

  it('mostra a falha e tenta de novo', async () => {
    fetchVisited
      .mockRejectedValueOnce(new ApiError('Fora do ar.', { kind: ApiErrorKind.SERVER, status: 503 }))
      .mockResolvedValueOnce([TEATRO]);
    renderSalvos('/salvos?aba=visitados');
    expect(await screen.findByText('Fora do ar.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Visitado em 28 de novembro de 2026')).toBeInTheDocument();
  });

  it('desmarcar pelo card tira o destino da lista na hora', async () => {
    removeVisitedPlace.mockResolvedValue(undefined);
    renderSalvos('/salvos?aba=visitados');
    await screen.findByText('Visitado em 28 de novembro de 2026');

    await userEvent.click(screen.getByRole('button', { name: 'Desmarcar Teatro Oficina como visitado' }));
    expect(removeVisitedPlace).toHaveBeenCalledWith('teatro');
    expect(screen.queryByText('Teatro Oficina')).not.toBeInTheDocument();
    expect(screen.getByText('Museu Afro Brasil')).toBeInTheDocument();
    expect(addVisitedPlace).not.toHaveBeenCalled();
  });
});
