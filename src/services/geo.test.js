import { describe, expect, it } from 'vitest';
import {
  distanceKm,
  formatDistance,
  formatRadius,
  isInsideMapBounds,
  positionFromLocation,
  toPosition,
} from './geo';

const SE = [-23.5503, -46.6339];
const MASP = [-23.5614, -46.6559];

describe('distanceKm', () => {
  it('calcula a distância em linha reta entre dois pontos', () => {
    expect(distanceKm(SE, MASP)).toBeCloseTo(2.6, 1);
    expect(distanceKm(SE, SE)).toBe(0);
  });
});

describe('isInsideMapBounds', () => {
  it('aceita a Grande São Paulo e recusa pontos fora dela', () => {
    expect(isInsideMapBounds(MASP)).toBe(true);
    expect(isInsideMapBounds([-22.9, -43.2])).toBe(false); // Rio de Janeiro
  });
});

describe('formatDistance', () => {
  it('usa metros abaixo de 1 km e km com vírgula acima', () => {
    expect(formatDistance(0.3456)).toBe('350 m');
    expect(formatDistance(0.001)).toBe('10 m');
    expect(formatDistance(1.234)).toBe('1,2 km');
    expect(formatDistance(10)).toBe('10 km');
  });
});

describe('formatRadius', () => {
  it('formata o raio do controle em km', () => {
    expect(formatRadius(0.5)).toBe('0,5 km');
    expect(formatRadius(2)).toBe('2 km');
  });
});

describe('toPosition', () => {
  it('aceita só [latitude, longitude] com dois números finitos', () => {
    expect(toPosition([-23.55, -46.63])).toEqual([-23.55, -46.63]);
    expect(toPosition([-23.55])).toBeNull();
    expect(toPosition([-23.55, -46.63, 0])).toBeNull();
    expect(toPosition([NaN, -46.63])).toBeNull();
    expect(toPosition(['-23.55', -46.63])).toBeNull();
    expect(toPosition(null)).toBeNull();
  });
});

describe('positionFromLocation', () => {
  it('troca a ordem do GeoJSON ([lng, lat]) para a do Leaflet ([lat, lng])', () => {
    expect(positionFromLocation({ type: 'Point', coordinates: [-46.63, -23.55] })).toEqual([
      -23.55, -46.63,
    ]);
  });

  it('devolve null sem coordenadas válidas', () => {
    expect(positionFromLocation(null)).toBeNull();
    expect(positionFromLocation({ type: 'Point', coordinates: null })).toBeNull();
    expect(positionFromLocation({ type: 'Point', coordinates: [Infinity, -23.55] })).toBeNull();
  });
});
