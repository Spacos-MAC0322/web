// src/hooks/useVisited.js
// Estado compartilhado dos destinos visitados do usuário autenticado (user story #18).
// Vive no <VisitedProvider> (montado pelo AuthProvider): marcar um espaço atualiza o check
// nos cards, na página do espaço e na aba "Destinos Visitados" ao mesmo tempo. Fora do
// provider (ex.: testes isolados de componentes), devolve um fallback anônimo seguro.
//
// Segue o mesmo desenho de useFavorites: os dois guardam listas diferentes do mesmo
// documento de user_places no backend, mas são independentes no app.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { RequestStatus } from './useApiRequest';
import { AuthStatus, useAuth } from './useAuth';
import { addVisitedPlace, fetchVisited, removeVisitedPlace } from '../services/visited';

export const VisitedContext = createContext(null);

const FALLBACK_VISITED = Object.freeze({
  visited: [],
  status: RequestStatus.IDLE,
  error: null,
  isAuthenticated: false,
  authStatus: AuthStatus.ANONYMOUS,
  isVisited: () => false,
  isPending: () => false,
  toggleVisited: async () => {},
  retry: () => {},
});

export function useVisitedState() {
  const { user, status: authStatus, isAuthenticated } = useAuth();
  const userId = isAuthenticated ? (user?.id ?? user?.email ?? 'authenticated') : null;
  const [attempt, setAttempt] = useState(0);
  // Resultado guardado com o usuário e a tentativa que o produziram, como em useApiRequest:
  // o estado atual é derivado, sem setState síncrono dentro do efeito.
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState({ userId: null, ids: new Set() });

  useEffect(() => {
    if (!userId) return undefined;
    const controller = new AbortController();
    fetchVisited({ signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ userId, attempt, data, error: null });
      },
      (error) => {
        if (!controller.signal.aborted) setResult({ userId, attempt, data: [], error });
      },
    );
    return () => controller.abort();
  }, [userId, attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  const settled = Boolean(userId && result?.userId === userId && result?.attempt === attempt);
  const visited = useMemo(
    () => (settled && Array.isArray(result.data) ? result.data : []),
    [settled, result],
  );
  const status = !userId
    ? RequestStatus.IDLE
    : !settled
      ? RequestStatus.LOADING
      : result.error
        ? RequestStatus.ERROR
        : RequestStatus.SUCCESS;
  const error = settled ? result.error : null;

  const visitedIds = useMemo(() => new Set(visited.map((item) => item.id)), [visited]);
  const pendingIds = useMemo(
    () => (userId && pending.userId === userId ? pending.ids : new Set()),
    [userId, pending],
  );
  const isVisited = useCallback((placeId) => visitedIds.has(placeId), [visitedIds]);
  const isPending = useCallback((placeId) => pendingIds.has(placeId), [pendingIds]);

  const markPending = useCallback(
    (placeId, active) => {
      setPending((current) => {
        const ids = new Set(current.userId === userId ? current.ids : []);
        if (active) ids.add(placeId);
        else ids.delete(placeId);
        return { userId, ids };
      });
    },
    [userId],
  );

  // Atualiza a lista local depois da resposta do backend, sem consultar de novo.
  const updateList = useCallback(
    (change) =>
      setResult((current) => {
        if (!userId) return current;
        const list = current?.userId === userId && Array.isArray(current.data) ? current.data : [];
        return { userId, attempt, data: change(list), error: null };
      }),
    [userId, attempt],
  );

  // Devolve true se o espaço ficou marcado como visitado, false se foi desmarcado.
  const toggleVisited = useCallback(
    async (placeId) => {
      markPending(placeId, true);
      try {
        if (visitedIds.has(placeId)) {
          await removeVisitedPlace(placeId);
          updateList((list) => list.filter((item) => item.id !== placeId));
          return false;
        }
        const added = await addVisitedPlace(placeId);
        // A visita mais recente fica no topo, como na lista do backend.
        updateList((list) => [added, ...list.filter((item) => item.id !== added.id)]);
        return true;
      } finally {
        markPending(placeId, false);
      }
    },
    [visitedIds, markPending, updateList],
  );

  return useMemo(
    () => ({
      visited,
      status,
      error,
      isAuthenticated,
      authStatus,
      isVisited,
      isPending,
      toggleVisited,
      retry,
    }),
    [visited, status, error, isAuthenticated, authStatus, isVisited, isPending, toggleVisited, retry],
  );
}

export function useVisited() {
  return useContext(VisitedContext) ?? FALLBACK_VISITED;
}
