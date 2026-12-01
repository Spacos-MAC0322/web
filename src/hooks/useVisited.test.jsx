import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError, ApiErrorKind } from '../services/api';
import { addVisitedPlace, fetchVisited, removeVisitedPlace } from '../services/visited';
import { RequestStatus } from './useApiRequest';
import { AuthContext, AuthStatus } from './useAuth';
import { useVisited, useVisitedState } from './useVisited';

vi.mock('../services/visited', () => ({
  fetchVisited: vi.fn(),
  addVisitedPlace: vi.fn(),
  removeVisitedPlace: vi.fn(),
}));

const LOGGED_IN = { user: { id: 'u1' }, status: AuthStatus.AUTHENTICATED, isAuthenticated: true };
const ANONYMOUS = { user: null, status: AuthStatus.ANONYMOUS, isAuthenticated: false };
const MUSEU = { id: 'museu', name: 'Museu', visitedAt: '2026-11-01T15:00:00Z' };
const TEATRO = { id: 'teatro', name: 'Teatro', visitedAt: '2026-11-28T15:00:00Z' };

function renderVisited(auth = LOGGED_IN) {
  return renderHook(() => useVisitedState(), {
    wrapper: ({ children }) => <AuthContext value={auth}>{children}</AuthContext>,
  });
}

describe('useVisitedState', () => {
  it('não consulta sem sessão', () => {
    const { result } = renderVisited(ANONYMOUS);
    expect(result.current.status).toBe(RequestStatus.IDLE);
    expect(result.current.visited).toEqual([]);
    expect(fetchVisited).not.toHaveBeenCalled();
  });

  it('carrega os visitados e responde se um espaço foi visitado', async () => {
    fetchVisited.mockResolvedValue([MUSEU]);
    const { result } = renderVisited();
    expect(result.current.status).toBe(RequestStatus.LOADING);

    await waitFor(() => expect(result.current.status).toBe(RequestStatus.SUCCESS));
    expect(result.current.visited).toEqual([MUSEU]);
    expect(result.current.isVisited('museu')).toBe(true);
    expect(result.current.isVisited('teatro')).toBe(false);
  });

  it('marca no topo da lista e desmarca, sem consultar a lista de novo', async () => {
    fetchVisited.mockResolvedValue([MUSEU]);
    addVisitedPlace.mockResolvedValue(TEATRO);
    removeVisitedPlace.mockResolvedValue(undefined);
    const { result } = renderVisited();
    await waitFor(() => expect(result.current.status).toBe(RequestStatus.SUCCESS));

    let marked;
    await act(async () => {
      marked = await result.current.toggleVisited('teatro');
    });
    expect(marked).toBe(true);
    expect(addVisitedPlace).toHaveBeenCalledWith('teatro');
    expect(result.current.visited.map((place) => place.id)).toEqual(['teatro', 'museu']);

    await act(async () => {
      marked = await result.current.toggleVisited('museu');
    });
    expect(marked).toBe(false);
    expect(removeVisitedPlace).toHaveBeenCalledWith('museu');
    expect(result.current.visited.map((place) => place.id)).toEqual(['teatro']);
    expect(fetchVisited).toHaveBeenCalledTimes(1);
  });

  it('indica o espaço com a marcação em andamento', async () => {
    fetchVisited.mockResolvedValue([]);
    let resolve;
    addVisitedPlace.mockReturnValue(new Promise((done) => (resolve = done)));
    const { result } = renderVisited();
    await waitFor(() => expect(result.current.status).toBe(RequestStatus.SUCCESS));

    let pending;
    act(() => {
      pending = result.current.toggleVisited('museu');
    });
    expect(result.current.isPending('museu')).toBe(true);
    await act(async () => {
      resolve(MUSEU);
      await pending;
    });
    expect(result.current.isPending('museu')).toBe(false);
  });

  it('mantém a lista e repassa o erro quando marcar falha', async () => {
    fetchVisited.mockResolvedValue([]);
    const failure = new ApiError('Fora do ar.', { kind: ApiErrorKind.SERVER, status: 503 });
    addVisitedPlace.mockRejectedValue(failure);
    const { result } = renderVisited();
    await waitFor(() => expect(result.current.status).toBe(RequestStatus.SUCCESS));

    await act(async () => {
      await expect(result.current.toggleVisited('museu')).rejects.toBe(failure);
    });
    expect(result.current.visited).toEqual([]);
    expect(result.current.isPending('museu')).toBe(false);
  });

  it('expõe a falha ao carregar e tenta de novo', async () => {
    const failure = new ApiError('Fora do ar.', { kind: ApiErrorKind.SERVER, status: 503 });
    fetchVisited.mockRejectedValueOnce(failure).mockResolvedValueOnce([MUSEU]);
    const { result } = renderVisited();
    await waitFor(() => expect(result.current.status).toBe(RequestStatus.ERROR));
    expect(result.current.error).toBe(failure);

    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe(RequestStatus.SUCCESS));
    expect(result.current.visited).toEqual([MUSEU]);
  });
});

describe('useVisited', () => {
  it('fora do provider, devolve um estado anônimo seguro', async () => {
    const { result } = renderHook(() => useVisited());
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isVisited('museu')).toBe(false);
    await expect(result.current.toggleVisited('museu')).resolves.toBeUndefined();
  });
});
