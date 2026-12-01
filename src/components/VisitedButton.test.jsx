import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, AuthStatus } from '../hooks/useAuth';
import { VisitedContext, useVisitedState } from '../hooks/useVisited';
import { ApiError, ApiErrorKind } from '../services/api';
import { addVisitedPlace, fetchVisited, removeVisitedPlace } from '../services/visited';
import VisitedButton from './VisitedButton';

vi.mock('../services/visited', () => ({
  fetchVisited: vi.fn(),
  addVisitedPlace: vi.fn(),
  removeVisitedPlace: vi.fn(),
}));

const LOGGED_IN = { user: { id: 'u1' }, status: AuthStatus.AUTHENTICATED, isAuthenticated: true };
const ANONYMOUS = { user: null, status: AuthStatus.ANONYMOUS, isAuthenticated: false };

function VisitedHarness({ children }) {
  return <VisitedContext value={useVisitedState()}>{children}</VisitedContext>;
}

function LoginPage() {
  return <p>Login, volta para {useLocation().state?.from}</p>;
}

function renderButton({ auth = LOGGED_IN, variant } = {}) {
  return render(
    <AuthContext value={auth}>
      <VisitedHarness>
        <MemoryRouter initialEntries={['/lugar/museu']}>
          <Routes>
            <Route
              path="/lugar/:id"
              element={<VisitedButton placeId="museu" placeName="Museu Afro Brasil" variant={variant} />}
            />
            <Route path="/login" element={<LoginPage />} />
          </Routes>
        </MemoryRouter>
      </VisitedHarness>
    </AuthContext>,
  );
}

describe('VisitedButton', () => {
  it('marca e desmarca o espaço como visitado', async () => {
    fetchVisited.mockResolvedValue([]);
    addVisitedPlace.mockResolvedValue({ id: 'museu', name: 'Museu Afro Brasil' });
    removeVisitedPlace.mockResolvedValue(undefined);
    renderButton();

    const mark = screen.getByRole('button', { name: 'Marcar Museu Afro Brasil como visitado' });
    expect(mark).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() => expect(fetchVisited).toHaveBeenCalled());

    await userEvent.click(mark);
    const unmark = await screen.findByRole('button', {
      name: 'Desmarcar Museu Afro Brasil como visitado',
    });
    expect(unmark).toHaveAttribute('aria-pressed', 'true');
    expect(addVisitedPlace).toHaveBeenCalledWith('museu');

    await userEvent.click(unmark);
    expect(
      await screen.findByRole('button', { name: 'Marcar Museu Afro Brasil como visitado' }),
    ).toBeInTheDocument();
    expect(removeVisitedPlace).toHaveBeenCalledWith('museu');
  });

  it('mostra o rótulo na variante pill', async () => {
    fetchVisited.mockResolvedValue([{ id: 'museu', name: 'Museu Afro Brasil' }]);
    renderButton({ variant: 'pill' });
    expect(screen.getByRole('button')).toHaveTextContent('Já visitei');
    expect(await screen.findByText('Visitado')).toBeInTheDocument();
  });

  it('sem sessão, leva ao login e guarda o espaço como volta', async () => {
    renderButton({ auth: ANONYMOUS });
    await userEvent.click(screen.getByRole('button', { name: 'Marcar Museu Afro Brasil como visitado' }));
    expect(screen.getByText('Login, volta para /lugar/museu')).toBeInTheDocument();
    expect(addVisitedPlace).not.toHaveBeenCalled();
  });

  it('continua desmarcado quando marcar falha', async () => {
    fetchVisited.mockResolvedValue([]);
    addVisitedPlace.mockRejectedValue(
      new ApiError('Fora do ar.', { kind: ApiErrorKind.SERVER, status: 503 }),
    );
    renderButton();
    await waitFor(() => expect(fetchVisited).toHaveBeenCalled());
    await userEvent.click(screen.getByRole('button', { name: /Marcar/ }));
    await waitFor(() => expect(screen.getByRole('button')).toBeEnabled());
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });
});
