// src/pages/Sobre.jsx
// Página "Sobre nós" (/sobre, issue #115): o que é o Spaços, de onde vêm os dados e quem
// faz o projeto.
import InfoPage, { ExternalLink, InfoSection } from '../components/InfoPage';

// Nomes como na Entrega 2 da disciplina, em ordem alfabética.
const TEAM = [
  "Andy d'Abadie de Lurbe",
  'Bianca Costa Galvão',
  'Enzo Rigazzo Oliveira',
  'Gabriela Victor',
  'Rafael Baía Sales',
];

export default function Sobre() {
  return (
    <InfoPage
      title="Sobre nós"
      intro="O Spaços é uma plataforma para descobrir espaços culturais, pontos históricos e polos artísticos de São Paulo, além dos circuitos mais conhecidos."
    >
      <InfoSection title="O que dá para fazer">
        <ul>
          <li>Explorar espaços culturais no mapa e buscar por nome, bairro, categoria ou região.</li>
          <li>Encontrar atrações perto de um endereço ou da sua localização.</li>
          <li>Conhecer a seleção “Fora do óbvio”, com espaços fora do circuito comercial.</li>
          <li>Salvar favoritos e marcar os destinos que você já visitou.</li>
          <li>
            Montar roteiros com horários, com aviso de locais fechados, previsão do tempo e
            linhas de ônibus entre as paradas.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="De onde vêm os dados">
        <ul>
          <li>
            Espaços culturais: Mapas Culturais, plataforma pública de dados abertos de
            cultura.
          </li>
          <li>Zonas e subprefeituras: GeoSampa, da Prefeitura de São Paulo.</li>
          <li>Linhas e horários de ônibus: SPTrans.</li>
          <li>Previsão do tempo: Open-Meteo.</li>
          <li>Mapa e busca de endereços: OpenStreetMap e Nominatim.</li>
        </ul>
        <p>
          Os dados dos espaços vêm das próprias fontes e podem estar desatualizados. Antes de
          sair, confirme horários e funcionamento com o local.
        </p>
      </InfoSection>

      <InfoSection title="Quem faz">
        <p>
          O Spaços é o projeto final da disciplina MAC0332 (Engenharia de Software) do
          Instituto de Matemática e Estatística da Universidade de São Paulo (IME-USP).
        </p>
        <ul aria-label="Equipe">
          {TEAM.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection title="Código aberto">
        <p>
          O código do Spaços é aberto, sob a licença GNU GPL v3, e está no{' '}
          <ExternalLink href="https://github.com/Spacos-MAC0322">GitHub</ExternalLink>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
