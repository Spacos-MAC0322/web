import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import L from 'leaflet';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PlacesMap from './Map';

const STOPS = [
  { key: 'k1', number: 1, placeId: 'museu', name: 'Museu Afro Brasil', position: [-23.58, -46.66], startTime: '10:00' },
  { key: 'k2', number: 2, placeId: 'teatro', name: 'Teatro Oficina', position: [-23.55, -46.64], startTime: '' },
  { key: 'k4', number: 4, placeId: 'sesc', name: 'Sesc Pompeia', position: [-23.52, -46.68], startTime: '16:30:00' },
];

function renderMap(props = {}) {
  return render(
    <MemoryRouter>
      <PlacesMap itineraryStops={STOPS} label="Mapa do roteiro" {...props} />
    </MemoryRouter>,
  );
}

function routePaths(container) {
  return container.querySelectorAll('.leaflet-overlay-pane path');
}

describe('PlacesMap com paradas de roteiro (#89)', () => {
  beforeEach(() => {
    // O jsdom não calcula layout; sem tamanho, o Leaflet não teria área para enquadrar.
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(800);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(320);
  });

  it('mostra um marcador numerado por parada, com o número da lista', () => {
    renderMap();
    expect(screen.getByRole('region', { name: 'Mapa do roteiro' })).toBeInTheDocument();
    const markers = ['Parada 1: Museu Afro Brasil', 'Parada 2: Teatro Oficina', 'Parada 4: Sesc Pompeia'].map(
      (title) => screen.getByTitle(title),
    );
    expect(markers.map((marker) => marker.textContent)).toEqual(['1', '2', '4']);
  });

  it('liga as paradas com uma linha tracejada, na ordem da visita', () => {
    const { container } = renderMap();
    const paths = routePaths(container);
    expect(paths).toHaveLength(1);
    expect(paths[0]).toHaveAttribute('stroke-dasharray', '8 8');
    // Três pontos: um "M" de início e dois "L" de segmento no caminho SVG.
    expect(paths[0].getAttribute('d').match(/L/g)).toHaveLength(2);
  });

  it('enquadra todas as paradas, e centraliza quando há só uma', () => {
    const fitBounds = vi.spyOn(L.Map.prototype, 'fitBounds');
    const setView = vi.spyOn(L.Map.prototype, 'setView');
    const { unmount } = renderMap();
    expect(fitBounds).toHaveBeenCalledWith(
      STOPS.map((stop) => stop.position),
      expect.objectContaining({ padding: [40, 40] }),
    );
    unmount();

    setView.mockClear();
    const { container } = renderMap({ itineraryStops: [STOPS[0]] });
    expect(setView).toHaveBeenCalledWith([-23.58, -46.66], 15);
    expect(routePaths(container)).toHaveLength(0);
  });

  it('abre o card da parada com o nome, o link e o horário de chegada', async () => {
    renderMap();
    await userEvent.click(screen.getByTitle('Parada 4: Sesc Pompeia'));
    expect(await screen.findByText('Parada 4')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sesc Pompeia' })).toHaveAttribute('href', '/lugar/sesc');
    expect(screen.getByText('Chegada às 16:30')).toBeInTheDocument();
  });

  it('atualiza número e título dos marcadores quando a ordem muda', () => {
    const { rerender } = renderMap();
    rerender(
      <MemoryRouter>
        <PlacesMap
          itineraryStops={[
            { ...STOPS[1], number: 1 },
            { ...STOPS[0], number: 2 },
          ]}
          label="Mapa do roteiro"
        />
      </MemoryRouter>,
    );
    expect(screen.getByTitle('Parada 1: Teatro Oficina')).toHaveTextContent('1');
    expect(screen.getByTitle('Parada 2: Museu Afro Brasil')).toHaveTextContent('2');
    expect(screen.queryByTitle('Parada 1: Museu Afro Brasil')).not.toBeInTheDocument();
    expect(screen.queryByTitle(/Sesc/)).not.toBeInTheDocument();
  });

  it('sem paradas de roteiro, continua sendo o mapa de exploração', () => {
    const { container } = render(
      <MemoryRouter>
        <PlacesMap />
      </MemoryRouter>,
    );
    expect(screen.getByRole('region', { name: 'Mapa de espaços culturais de São Paulo' })).toBeInTheDocument();
    expect(screen.queryByTitle(/Parada/)).not.toBeInTheDocument();
    expect(routePaths(container)).toHaveLength(0);
  });
});
