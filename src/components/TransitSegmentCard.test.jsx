import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearTransitCache } from '../hooks/useTransitLeg';
import { ApiError, ApiErrorKind } from '../services/api';
import { fetchTransitLeg } from '../services/itineraries';
import TransitSegmentCard, { MAX_WALK_MINUTES } from './TransitSegmentCard';

vi.mock('../services/itineraries', () => ({ fetchTransitLeg: vi.fn() }));

const FROM = [-23.5329, -46.6708];
const TO = [-23.5614, -46.6559];
const BUS = {
  lines: [
    { code: '875A-10', headsign: 'Metrô Butantã', routeId: '875A-10' },
    { code: '6500-10', headsign: null, routeId: '6500-10' },
  ],
  durationMinutes: 28,
};

function renderCard(props = {}) {
  return render(
    <TransitSegmentCard from={FROM} to={TO} previousNumber={1} departureAt="2026-11-30T15:00" {...props} />,
  );
}

function toggle() {
  return screen.getByRole('button', { name: /Como chegar da parada 1/ });
}

beforeEach(() => {
  clearTransitCache();
});

describe('TransitSegmentCard', () => {
  it('começa fechado e só consulta ao abrir', async () => {
    fetchTransitLeg.mockResolvedValue(BUS);
    renderCard();
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(fetchTransitLeg).not.toHaveBeenCalled();

    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(fetchTransitLeg).toHaveBeenCalledWith(
      { from: FROM, to: TO, departureAt: '2026-11-30T15:00' },
      { signal: expect.any(AbortSignal) },
    );
  });

  it('lista as linhas sugeridas, o tempo e o horário de saída', async () => {
    fetchTransitLeg.mockResolvedValue(BUS);
    renderCard();
    await userEvent.click(toggle());

    const lines = await screen.findByRole('list', { name: 'Linhas de ônibus sugeridas' });
    const items = within(lines).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('875A-10 · Metrô Butantã');
    expect(items[1]).toHaveTextContent('6500-10');
    expect(items[1]).not.toHaveTextContent('·');
    expect(screen.getByText(/de ônibus, incluindo caminhada e espera/)).toHaveTextContent(
      '~28 min de ônibus',
    );
    expect(screen.getByText(/Saindo às 15:00\./)).toHaveTextContent(/sem trânsito em tempo real/);
  });

  it('avisa que as linhas são do horário atual quando não há horário planejado', async () => {
    fetchTransitLeg.mockResolvedValue(BUS);
    renderCard({ departureAt: null });
    await userEvent.click(toggle());
    expect(await screen.findByText(/Linhas do horário atual/)).toBeInTheDocument();
  });

  it('sem linha direta, sugere ir a pé quando a caminhada é curta', async () => {
    fetchTransitLeg.mockResolvedValue({ lines: [], durationMinutes: 15 });
    renderCard();
    await userEvent.click(toggle());
    expect(
      await screen.findByText('Nenhuma linha de ônibus direta encontrada. A pé: ~15 min.'),
    ).toBeInTheDocument();
  });

  it(`não sugere caminhar mais de ${MAX_WALK_MINUTES} minutos`, async () => {
    fetchTransitLeg.mockResolvedValue({ lines: [], durationMinutes: MAX_WALK_MINUTES + 1 });
    renderCard();
    await userEvent.click(toggle());
    expect(await screen.findByText('Nenhuma linha de ônibus direta encontrada.')).toBeInTheDocument();
    expect(screen.queryByText(/A pé/)).not.toBeInTheDocument();
  });

  it('mostra horas em trajetos longos', async () => {
    fetchTransitLeg.mockResolvedValue({ ...BUS, durationMinutes: 75 });
    renderCard();
    await userEvent.click(toggle());
    expect(await screen.findByText(/~1 h 15 min/)).toBeInTheDocument();
  });

  it('mostra a falha e tenta de novo', async () => {
    fetchTransitLeg
      .mockRejectedValueOnce(new ApiError('Fora do ar.', { kind: ApiErrorKind.SERVER, status: 503 }))
      .mockResolvedValueOnce(BUS);
    renderCard();
    await userEvent.click(toggle());
    expect(await screen.findByText('Fora do ar.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('list', { name: 'Linhas de ônibus sugeridas' })).toBeInTheDocument();
  });

  it('reaproveita o trecho já consultado ao fechar e abrir de novo', async () => {
    fetchTransitLeg.mockResolvedValue(BUS);
    const { unmount } = renderCard();
    await userEvent.click(toggle());
    await screen.findByRole('list', { name: 'Linhas de ônibus sugeridas' });
    unmount();

    renderCard();
    await userEvent.click(toggle());
    expect(await screen.findByRole('list', { name: 'Linhas de ônibus sugeridas' })).toBeInTheDocument();
    expect(fetchTransitLeg).toHaveBeenCalledTimes(1);
  });

  it('consulta de novo se o horário de partida muda', async () => {
    fetchTransitLeg.mockResolvedValue(BUS);
    const { rerender } = renderCard();
    await userEvent.click(toggle());
    await screen.findByRole('list', { name: 'Linhas de ônibus sugeridas' });

    rerender(<TransitSegmentCard from={FROM} to={TO} previousNumber={1} departureAt="2026-11-30T18:00" />);
    expect(await screen.findByText(/Saindo às 18:00/)).toBeInTheDocument();
    expect(fetchTransitLeg).toHaveBeenCalledTimes(2);
  });

  it('não aparece sem as coordenadas das duas paradas', () => {
    const { container } = renderCard({ from: null });
    expect(container).toBeEmptyDOMElement();
  });

  it('não consulta quando a parada repete o local da anterior', () => {
    renderCard({ to: FROM });
    expect(screen.getByText('Mesmo local da parada 1.')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
