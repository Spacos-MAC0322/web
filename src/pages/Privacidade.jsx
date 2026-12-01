// src/pages/Privacidade.jsx
// Política de Privacidade (/privacidade, issue #115). Descreve os dados que o app de fato
// guarda e envia; ao mudar o que é guardado, atualize este texto e a data.
import InfoPage, { ExternalLink, InfoSection, ISSUES_URL } from '../components/InfoPage';

export default function Privacidade() {
  return (
    <InfoPage
      title="Política de Privacidade"
      intro="Esta página explica quais dados o Spaços guarda, para que servem e com quem são compartilhados."
      updatedAt="1º de dezembro de 2026"
    >
      <InfoSection title="Sem conta">
        <p>
          Você pode explorar o mapa, buscar espaços e ver os detalhes de cada lugar sem criar
          conta. Nesse caso, o Spaços não guarda dados sobre você.
        </p>
      </InfoSection>

      <InfoSection title="Dados guardados quando você cria uma conta">
        <ul>
          <li>Nome e e-mail, informados no cadastro.</li>
          <li>
            Senha: guardamos apenas um resumo criptográfico (hash bcrypt), nunca a senha em si.
          </li>
          <li>Espaços favoritos e destinos marcados como visitados, com a data da marcação.</li>
          <li>Roteiros: nome, data, paradas e horários planejados.</li>
        </ul>
        <p>Esses dados servem apenas para oferecer essas funções a você.</p>
      </InfoSection>

      <InfoSection title="No seu navegador">
        <p>
          Ao entrar, o Spaços guarda no armazenamento local do navegador (localStorage) um
          código de acesso que mantém você conectado. Ele expira em até 24 horas e é apagado
          quando você sai da conta. O Spaços não usa cookies, ferramentas de análise ou
          publicidade.
        </p>
      </InfoSection>

      <InfoSection title="Serviços externos">
        <p>Algumas funções dependem de serviços de terceiros:</p>
        <ul>
          <li>
            O seu navegador carrega as imagens do mapa do OpenStreetMap e as fontes do Google
            Fonts. Esses serviços recebem o endereço IP do seu acesso, como qualquer site.
          </li>
          <li>
            A busca por endereço envia o texto digitado ao Nominatim (OpenStreetMap), por meio
            do servidor do Spaços.
          </li>
          <li>
            A previsão do tempo é consultada na Open-Meteo pelo servidor do Spaços, que envia
            apenas a data do roteiro e a localização do centro de São Paulo.
          </li>
          <li>
            As linhas de ônibus entre as paradas são calculadas no próprio servidor do
            Spaços, com dados públicos da SPTrans; nada do seu roteiro é enviado à SPTrans.
          </li>
        </ul>
        <p>Nome, e-mail, senha e roteiros não são enviados a esses serviços.</p>
      </InfoSection>

      <InfoSection title="Seus direitos e contato">
        <p>
          Você pode remover favoritos, visitados e roteiros a qualquer momento pelo próprio
          app. Ainda não é possível excluir a conta pelo app: para pedir a exclusão, ou para
          tirar dúvidas sobre esta política, abra uma{' '}
          <ExternalLink href={ISSUES_URL}>issue no GitHub do projeto</ExternalLink>. As issues
          são públicas: não inclua e-mail, senha ou outros dados pessoais. A equipe entra em
          contato para confirmar o pedido.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
