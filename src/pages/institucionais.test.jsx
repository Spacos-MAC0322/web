import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Layout from '../components/Layout';
import Acessibilidade from './Acessibilidade';
import NaoEncontrada from './NaoEncontrada';
import Privacidade from './Privacidade';
import Sobre from './Sobre';
import Termos from './Termos';

// Mesmas rotas do App.jsx para as páginas do rodapé (issue #115).
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<h1>Início</h1>} />
          <Route path="explorar" element={<h1>Explorar</h1>} />
          <Route path="login" element={<h1>Entrar na conta</h1>} />
          <Route path="sobre" element={<Sobre />} />
          <Route path="termos" element={<Termos />} />
          <Route path="privacidade" element={<Privacidade />} />
          <Route path="acessibilidade" element={<Acessibilidade />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

function footer() {
  return screen.getByRole('contentinfo');
}

describe('rodapé', () => {
  it.each([
    ['Sobre nós', 'Sobre nós'],
    ['Termos e Serviços', 'Termos e Serviços'],
    ['Política de Privacidade', 'Política de Privacidade'],
    ['Política de Acessibilidade', 'Política de Acessibilidade'],
  ])('o link "%s" abre a página com conteúdo', async (link, heading) => {
    renderAt('/');
    await userEvent.click(within(footer()).getByRole('link', { name: link }));
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThan(1);
  });

  it('mostra "Entrar" em português, levando ao login', async () => {
    renderAt('/');
    expect(within(footer()).queryByText('Sign in')).not.toBeInTheDocument();
    await userEvent.click(within(footer()).getByRole('link', { name: 'Entrar' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Entrar na conta' })).toBeInTheDocument();
  });

  it('troca as redes sociais pelo GitHub do projeto', () => {
    renderAt('/');
    const github = within(footer()).getByRole('link', { name: 'Spaços no GitHub (abre em nova aba)' });
    expect(github).toHaveAttribute('href', 'https://github.com/Spacos-MAC0322');
    expect(github).toHaveAttribute('target', '_blank');
    expect(github).toHaveAttribute('rel', 'noopener noreferrer');
    for (const name of ['Instagram', 'X', 'Pinterest', 'Facebook']) {
      expect(within(footer()).queryByRole('link', { name })).not.toBeInTheDocument();
    }
  });
});

describe('páginas institucionais', () => {
  it('Sobre nós apresenta o projeto, as fontes de dados e a equipe', () => {
    renderAt('/sobre');
    expect(screen.getByText(/MAC0332 \(Engenharia de Software\)/)).toBeInTheDocument();
    expect(screen.getByText(/Mapas Culturais/)).toBeInTheDocument();
    const team = screen.getByRole('list', { name: 'Equipe' });
    expect(within(team).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      "Andy d'Abadie de Lurbe",
      'Bianca Costa Galvão',
      'Enzo Rigazzo Oliveira',
      'Gabriela Victor',
      'Rafael Baía Sales',
    ]);
  });

  it('a Política de Privacidade descreve os dados guardados e como pedir a exclusão', () => {
    renderAt('/privacidade');
    expect(screen.getByText(/hash bcrypt/)).toBeInTheDocument();
    expect(screen.getByText(/não usa cookies/)).toBeInTheDocument();
    expect(screen.getByText(/nada do seu roteiro é enviado à SPTrans/)).toBeInTheDocument();
    const issues = screen.getByRole('link', { name: /issue no GitHub do projeto/ });
    expect(issues).toHaveAttribute('href', 'https://github.com/Spacos-MAC0322/spacos-mac0332/issues');
    expect(issues).toHaveTextContent('(abre em nova aba)');
    expect(screen.getByText(/não inclua e-mail, senha ou outros dados pessoais/)).toBeInTheDocument();
  });

  it('os Termos apontam para a Política de Privacidade', async () => {
    renderAt('/termos');
    const page = screen.getByRole('article', { name: 'Termos e Serviços' });
    await userEvent.click(within(page).getByRole('link', { name: 'Política de Privacidade' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Política de Privacidade' })).toBeInTheDocument();
  });

  it('a Política de Acessibilidade traz as limitações conhecidas e o contato', () => {
    renderAt('/acessibilidade');
    expect(screen.getByRole('heading', { level: 2, name: 'Limitações conhecidas' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /issue no GitHub do projeto/ })).toBeInTheDocument();
  });
});

describe('página não encontrada', () => {
  it('aparece para qualquer endereço sem página e oferece caminhos de volta', async () => {
    renderAt('/endereco/que-nao-existe');
    expect(screen.getByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Ir para o início' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Início' })).toBeInTheDocument();
  });

  it('também oferece explorar os espaços', async () => {
    renderAt('/sobre/algo');
    await userEvent.click(screen.getByRole('link', { name: 'Explorar espaços' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Explorar' })).toBeInTheDocument();
  });
});
