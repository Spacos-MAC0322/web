// src/hooks/useTransitLeg.js
// Trecho de transporte entre duas paradas (issue #94). O componente só o usa com a seção
// aberta. Os resultados ficam em cache por origem, destino e horário de partida:
// reordenar paradas ou editar outra parte do roteiro não repete a consulta.
import { useCallback } from 'react';
import { fetchTransitLeg } from '../services/itineraries';
import useApiRequest from './useApiRequest';

const cache = new Map();

export function transitLegKey({ from, to, departureAt }) {
  return JSON.stringify([from, to, departureAt ?? null]);
}

// Para testes: cada um começa sem trechos guardados.
export function clearTransitCache() {
  cache.clear();
}

// leg: { from, to, departureAt } (from/to em [latitude, longitude]).
export default function useTransitLeg(leg) {
  const key = transitLegKey(leg);
  const request = useCallback(
    async (signal) => {
      if (cache.has(key)) return cache.get(key);
      const [from, to, departureAt] = JSON.parse(key);
      const result = await fetchTransitLeg({ from, to, departureAt }, { signal });
      // Só respostas bem-sucedidas entram no cache; uma falha pode ser tentada de novo.
      cache.set(key, result);
      return result;
    },
    [key],
  );
  return useApiRequest(request);
}
