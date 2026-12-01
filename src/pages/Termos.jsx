// src/pages/Termos.jsx
// Termos de Uso (/termos, issue #115).
import { Link } from 'react-router-dom';
import InfoPage, { ExternalLink, InfoSection } from '../components/InfoPage';

export default function Termos() {
  return (
    <InfoPage
      title="Termos e Serviços"
      intro="Ao usar o Spaços, você concorda com estes termos."
      updatedAt="1º de dezembro de 2026"
    >
      <InfoSection title="Sobre o serviço">
        <p>
          O Spaços é um projeto acadêmico da disciplina MAC0332 (Engenharia de Software) do
          IME-USP. É gratuito, não tem fins comerciais e pode mudar, ficar fora do ar ou ser
          encerrado sem aviso.
        </p>
      </InfoSection>

      <InfoSection title="Informações exibidas">
        <ul>
          <li>
            Os dados dos espaços culturais vêm de fontes públicas, como o Mapas Culturais, e
            podem estar incompletos ou desatualizados.
          </li>
          <li>
            Horários de funcionamento, avisos de local fechado, previsão do tempo e linhas de
            ônibus são estimativas. Confirme com o local e com a SPTrans antes de sair.
          </li>
          <li>O Spaços não se responsabiliza por decisões tomadas com base nessas informações.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Sua conta">
        <ul>
          <li>Você é responsável por manter sua senha em segredo.</li>
          <li>Use o Spaços de forma lícita e sem prejudicar o serviço ou outras pessoas.</li>
          <li>
            O tratamento dos seus dados está descrito na{' '}
            <Link to="/privacidade">Política de Privacidade</Link>.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Código e licença">
        <p>
          O código do Spaços é aberto, sob a licença{' '}
          <ExternalLink href="https://www.gnu.org/licenses/gpl-3.0.html">GNU GPL v3</ExternalLink>.
          Os dados de terceiros seguem as licenças das respectivas fontes.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
