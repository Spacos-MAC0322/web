// src/services/visited.js
// Destinos visitados pelo usuário logado (user story #18): GET /api/users/me/visited,
// POST /api/users/me/visited/{place_id} e DELETE /api/users/me/visited/{place_id}.
// A lista vem da visita mais recente para a mais antiga; visitedAt é quando o espaço foi
// marcado pela primeira vez (marcar de novo não muda a data).
import api from './api';
import { positionFromLocation } from './geo';

function visitedPath(placeId) {
  return `/api/users/me/visited/${encodeURIComponent(placeId)}`;
}

function toVisitedPlace(place) {
  return {
    id: place.id,
    name: place.name,
    category: place.primary_category ?? null,
    neighborhood: place.neighborhood ?? null,
    summary: place.short_description ?? null,
    badges: place.badges ?? {},
    position: positionFromLocation(place.location),
    visitedAt: place.visited_at ?? null,
  };
}

export async function fetchVisited({ signal } = {}) {
  const { data } = await api.get('/api/users/me/visited', { signal });
  return Array.isArray(data) ? data.map(toVisitedPlace) : [];
}

export async function addVisitedPlace(placeId, { signal } = {}) {
  const { data } = await api.post(visitedPath(placeId), null, { signal });
  return toVisitedPlace(data);
}

export async function removeVisitedPlace(placeId, { signal } = {}) {
  await api.delete(visitedPath(placeId), { signal });
}
