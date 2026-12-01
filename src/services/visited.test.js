import { describe, expect, it, vi } from 'vitest';
import api from './api';
import { addVisitedPlace, fetchVisited, removeVisitedPlace } from './visited';

const API_PLACE = {
  id: 'mapas_saas:space:31',
  name: 'Casa de Cultura do Butantã',
  primary_category: 'Casa de Cultura',
  badges: { is_free: true },
  location: { type: 'Point', coordinates: [-46.73, -23.57] },
  visited_at: '2026-11-28T15:00:00Z',
};

describe('services/visited', () => {
  it('fetchVisited consulta GET /api/users/me/visited e normaliza os lugares', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({
      data: [API_PLACE, { id: 'b', name: 'Museu B' }],
    });
    const { signal } = new AbortController();

    await expect(fetchVisited({ signal })).resolves.toEqual([
      {
        id: 'mapas_saas:space:31',
        name: 'Casa de Cultura do Butantã',
        category: 'Casa de Cultura',
        neighborhood: null,
        summary: null,
        badges: { is_free: true },
        position: [-23.57, -46.73],
        visitedAt: '2026-11-28T15:00:00Z',
      },
      {
        id: 'b',
        name: 'Museu B',
        category: null,
        neighborhood: null,
        summary: null,
        badges: {},
        position: null,
        visitedAt: null,
      },
    ]);
    expect(get).toHaveBeenCalledWith('/api/users/me/visited', { signal });
  });

  it('fetchVisited devolve lista vazia quando a resposta não é uma lista', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({ data: null });
    await expect(fetchVisited()).resolves.toEqual([]);
  });

  it('addVisitedPlace envia POST com o id codificado e devolve a data da visita', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: API_PLACE });
    const { signal } = new AbortController();

    const place = await addVisitedPlace('mapas_saas:space:31', { signal });

    expect(place.visitedAt).toBe('2026-11-28T15:00:00Z');
    expect(post).toHaveBeenCalledWith('/api/users/me/visited/mapas_saas%3Aspace%3A31', null, {
      signal,
    });
  });

  it('removeVisitedPlace envia DELETE com o id codificado', async () => {
    const del = vi.spyOn(api, 'delete').mockResolvedValue({ data: '' });
    await expect(removeVisitedPlace('a/b')).resolves.toBeUndefined();
    expect(del).toHaveBeenCalledWith('/api/users/me/visited/a%2Fb', { signal: undefined });
  });
});
