// src/components/TransitSegmentCard.jsx
// "Como chegar" entre duas paradas seguidas do roteiro (issue #94, user story #14): seção
// expansível com as linhas de ônibus de conexão direta e o tempo estimado, calculados pelo
// backend com a rede da SPTrans. Só consulta ao abrir, para não fazer uma requisição por
// trecho a cada edição.
import { useId, useState } from 'react';
import { RequestStatus } from '../hooks/useApiRequest';
import useTransitLeg from '../hooks/useTransitLeg';
import RequestError from './RequestError';
import styles from './TransitSegmentCard.module.css';

const TRANSIT_ERROR = 'Não foi possível consultar o transporte público agora.';
// Acima disso, sugerir ir a pé não ajuda: o card só diz que não há linha direta.
export const MAX_WALK_MINUTES = 60;

function minutesText(minutes) {
  if (minutes === null) return 'tempo não estimado';
  if (minutes < 60) return `~${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `~${hours} h ${rest} min` : `~${hours} h`;
}

function LegResult({ leg, departureTime }) {
  const departure = departureTime
    ? `Saindo às ${departureTime}.`
    : 'Linhas do horário atual: defina a data e os horários para ver as do passeio.';

  if (leg.lines.length === 0) {
    const walk =
      leg.durationMinutes !== null && leg.durationMinutes <= MAX_WALK_MINUTES
        ? ` A pé: ${minutesText(leg.durationMinutes)}.`
        : '';
    return (
      <p className={styles.note}>
        Nenhuma linha de ônibus direta encontrada.{walk}
      </p>
    );
  }

  return (
    <>
      <p className={styles.duration}>
        <strong>{minutesText(leg.durationMinutes)}</strong> de ônibus, incluindo caminhada e
        espera.
      </p>
      <ul className={styles.lines} aria-label="Linhas de ônibus sugeridas">
        {leg.lines.map((line) => (
          <li key={`${line.code}-${line.headsign}`} className={styles.line}>
            <span aria-hidden="true">🚌</span> <strong>{line.code}</strong>
            {line.headsign && <span className={styles.headsign}> · {line.headsign}</span>}
          </li>
        ))}
      </ul>
      <p className={styles.note}>
        {departure} Estimativa pela rede da SPTrans, sem trânsito em tempo real; só conexões
        diretas.
      </p>
    </>
  );
}

function LegDetails({ from, to, departureAt }) {
  const { data, status, error, retry } = useTransitLeg({ from, to, departureAt });
  if (status === RequestStatus.ERROR) {
    return <RequestError error={error} onRetry={retry} fallbackMessage={TRANSIT_ERROR} />;
  }
  if (status !== RequestStatus.SUCCESS) {
    return <p className={styles.note}>Consultando transporte público…</p>;
  }
  return <LegResult leg={data} departureTime={departureAt?.slice(11, 16) ?? null} />;
}

// from/to: [latitude, longitude] das duas paradas; previousNumber: número da parada de
// origem, para o rótulo. departureAt: "YYYY-MM-DDTHH:MM" ou null.
export default function TransitSegmentCard({ from, to, previousNumber, departureAt = null }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();

  if (!from || !to) return null;
  if (from[0] === to[0] && from[1] === to[1]) {
    return <p className={styles.same}>Mesmo local da parada {previousNumber}.</p>;
  }

  return (
    <div className={styles.segment}>
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={detailsId}
      >
        <span aria-hidden="true">{open ? '▾' : '▸'}</span> Como chegar da parada{' '}
        {previousNumber} de transporte público
      </button>
      {open && (
        <div id={detailsId} className={styles.details}>
          <LegDetails from={from} to={to} departureAt={departureAt} />
        </div>
      )}
    </div>
  );
}
