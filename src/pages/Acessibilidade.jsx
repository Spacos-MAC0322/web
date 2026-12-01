// src/pages/Acessibilidade.jsx
// Política de Acessibilidade (/acessibilidade, issue #115). Lista só o que o app já faz;
// ao mudar algo de acessibilidade, revise este texto.
import InfoPage, { ExternalLink, InfoSection, ISSUES_URL } from '../components/InfoPage';

export default function Acessibilidade() {
  return (
    <InfoPage
      title="Política de Acessibilidade"
      intro="Queremos que o Spaços possa ser usado por todas as pessoas, inclusive com teclado, leitor de tela ou ampliação."
      updatedAt="1º de dezembro de 2026"
    >
      <InfoSection title="O que buscamos">
        <p>
          Usamos como referência as Diretrizes de Acessibilidade para Conteúdo Web (WCAG) 2.1,
          nível AA. O Spaços ainda não passou por uma auditoria formal de acessibilidade.
        </p>
      </InfoSection>

      <InfoSection title="O que já está disponível">
        <ul>
          <li>
            Navegação pelo teclado, com foco sempre visível. Painéis e cards que se abrem
            sobre a página, como o “Adicionar ao roteiro” e os cards do mapa, fecham com Esc.
          </li>
          <li>
            Nas paradas de um roteiro, a ordem muda com os botões ↑ e ↓ ou arrastando pelo
            teclado (espaço para pegar, setas para mover), com anúncios para leitores de tela.
          </li>
          <li>Botões e campos com nomes descritivos para leitores de tela.</li>
          <li>Cores com contraste adequado sobre o fundo claro.</li>
          <li>
            Avisos, como o de local fechado ou de conflito de horário, não dependem só da cor:
            trazem texto e ícone.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Limitações conhecidas">
        <ul>
          <li>
            O mapa interativo depende da visão. As mesmas informações estão na lista de espaços
            ao lado do mapa e na lista de paradas de cada roteiro.
          </li>
          <li>
            As informações de acessibilidade dos espaços (como rampas e banheiros adaptados)
            vêm das fontes de dados e ainda são poucas.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Encontrou uma barreira?">
        <p>
          Conte para a gente abrindo uma{' '}
          <ExternalLink href={ISSUES_URL}>issue no GitHub do projeto</ExternalLink>, com a
          página e o que aconteceu. As issues são públicas: não inclua dados pessoais.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
