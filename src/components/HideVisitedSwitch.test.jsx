import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VisitedContext } from '../hooks/useVisited';
import HideVisitedSwitch from './HideVisitedSwitch';

function renderSwitch({ checked = false, visited = [] } = {}) {
  const onChange = vi.fn();
  render(
    <VisitedContext value={{ visited, isVisited: () => false }}>
      <HideVisitedSwitch checked={checked} onChange={onChange} />
    </VisitedContext>,
  );
  return { onChange };
}

function toggle() {
  return screen.getByRole('switch', { name: 'Ocultar locais já visitados' });
}

describe('HideVisitedSwitch', () => {
  it('é um interruptor que liga e desliga', async () => {
    const { onChange } = renderSwitch();
    expect(toggle()).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(toggle());
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('pelo teclado, espaço alterna', async () => {
    const { onChange } = renderSwitch({ checked: true });
    toggle().focus();
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('ligado, diz quantos lugares ficam de fora', () => {
    renderSwitch({ checked: true, visited: [{ id: 'a' }, { id: 'b' }] });
    expect(toggle()).toHaveAttribute('aria-checked', 'true');
    expect(toggle()).toHaveAccessibleDescription('2 lugares visitados ficam de fora.');
  });

  it('ligado e sem visitados, explica que ainda não há o que ocultar', () => {
    renderSwitch({ checked: true });
    expect(toggle()).toHaveAccessibleDescription(
      'Você ainda não marcou nenhum lugar como visitado.',
    );
  });

  it('desligado, não mostra a explicação', () => {
    renderSwitch({ visited: [{ id: 'a' }] });
    expect(toggle()).not.toHaveAccessibleDescription();
    expect(screen.queryByText(/fica de fora|ficam de fora/)).not.toBeInTheDocument();
  });
});
