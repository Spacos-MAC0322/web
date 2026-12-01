// src/pages/Salvos.jsx
// Página "Salvos" (/salvos): os espaços culturais que o usuário logado guardou, em duas
// abas: "Meus Favoritos" (issue #79) e "Destinos Visitados" (issue #82, user story #18).
// A aba aberta fica na URL (/salvos?aba=visitados), para links diretos e para o botão
// voltar do navegador.
import { useId, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PlaceCard from '../components/PlaceCard';
import RequestError from '../components/RequestError';
import { RequestStatus } from '../hooks/useApiRequest';
import { AuthStatus, useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';
import { useVisited } from '../hooks/useVisited';
import styles from './Salvos.module.css';

const FAVORITES_ERROR = 'Não foi possível carregar seus espaços favoritos. Tente novamente.';
const VISITED_ERROR = 'Não foi possível carregar seus destinos visitados. Tente novamente.';

const TABS = [
  { id: 'favoritos', label: 'Meus Favoritos' },
  { id: 'visitados', label: 'Destinos Visitados' },
];
const DEFAULT_TAB = TABS[0].id;

const VISIT_DATE = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
});

function formatVisitDate(visitedAt) {
  const date = visitedAt ? new Date(visitedAt) : null;
  return date && !Number.isNaN(date.getTime()) ? VISIT_DATE.format(date) : null;
}

function AnonymousState() {
  return (
    <section className={styles.emptyCard} aria-labelledby="salvos-login-title">
      <h2 id="salvos-login-title" className={styles.emptyTitle}>
        Entre para ver seus espaços salvos
      </h2>
      <p className={styles.emptyText}>
        Com uma conta no Spaços, você pode favoritar espaços culturais, marcar os que já
        visitou e consultá-los facilmente depois.
      </p>
      <Link to="/login" state={{ from: '/salvos' }} className={styles.actionLink}>
        Entrar na conta
      </Link>
    </section>
  );
}

function EmptyState({ id, title, text }) {
  return (
    <section className={styles.emptyCard} aria-labelledby={id}>
      <h2 id={id} className={styles.emptyTitle}>
        {title}
      </h2>
      <p className={styles.emptyText}>{text}</p>
      <Link to="/explorar" className={styles.actionLink}>
        Explorar espaços
      </Link>
    </section>
  );
}

function PlaceList({ places, label, renderExtra }) {
  return (
    <ul className={styles.grid} aria-label={label}>
      {places.map((place, index) => (
        <li key={place.id} className={styles.item}>
          <PlaceCard place={place} headingLevel={2} tone={index % 2 === 0 ? 'green' : 'mustard'} />
          {renderExtra?.(place)}
        </li>
      ))}
    </ul>
  );
}

function ListState({ status, error, retry, fallbackMessage, loadingText, children }) {
  if (status === RequestStatus.ERROR) {
    return <RequestError error={error} onRetry={retry} fallbackMessage={fallbackMessage} />;
  }
  if (status !== RequestStatus.SUCCESS) {
    return (
      <p className={styles.loading} role="status">
        {loadingText}
      </p>
    );
  }
  return children;
}

function FavoritesPanel() {
  const { favorites, status, error, retry } = useFavorites();
  return (
    <ListState
      status={status}
      error={error}
      retry={retry}
      fallbackMessage={FAVORITES_ERROR}
      loadingText="Carregando seus favoritos…"
    >
      {favorites.length === 0 ? (
        <EmptyState
          id="salvos-empty-title"
          title="Você ainda não salvou nenhum espaço"
          text="Toque na estrela nos cards ou na página de detalhes de um espaço cultural para guardá-lo aqui."
        />
      ) : (
        <PlaceList places={favorites} label="Espaços culturais favoritos" />
      )}
    </ListState>
  );
}

function VisitedPanel() {
  const { visited, status, error, retry } = useVisited();
  return (
    <ListState
      status={status}
      error={error}
      retry={retry}
      fallbackMessage={VISITED_ERROR}
      loadingText="Carregando seus destinos visitados…"
    >
      {visited.length === 0 ? (
        <EmptyState
          id="salvos-visitados-vazio"
          title="Você ainda não marcou nenhum destino como visitado"
          text="Toque em “Já visitei” nos cards ou na página de um espaço cultural para registrar os lugares que você já conhece."
        />
      ) : (
        <PlaceList
          places={visited}
          label="Destinos visitados"
          renderExtra={(place) => {
            const date = formatVisitDate(place.visitedAt);
            return date && <p className={styles.visitDate}>Visitado em {date}</p>;
          }}
        />
      )}
    </ListState>
  );
}

// Abas no padrão ARIA (tablist): ←/→ trocam de aba, Home/End vão às pontas, e só a aba
// ativa entra na ordem do Tab. Trocar de aba é imediato, sem precisar de Enter.
function Tabs({ active, onSelect, idPrefix }) {
  const refs = useRef({});
  const handleKeyDown = (event) => {
    const index = TABS.findIndex((tab) => tab.id === active);
    const next = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onSelect(TABS[next].id);
    refs.current[TABS[next].id]?.focus();
  };
  return (
    <div role="tablist" aria-label="Espaços salvos" className={styles.tabs}>
      {TABS.map((tab) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            ref={(element) => {
              refs.current[tab.id] = element;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            className={`${styles.tab} ${selected ? styles.tabActive : ''}`.trim()}
            onClick={() => onSelect(tab.id)}
            onKeyDown={handleKeyDown}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default function Salvos() {
  const { status: authStatus, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const idPrefix = useId();
  const requested = searchParams.get('aba');
  const active = TABS.some((tab) => tab.id === requested) ? requested : DEFAULT_TAB;

  const selectTab = (tab) => {
    if (tab === active) return;
    setSearchParams(tab === DEFAULT_TAB ? {} : { aba: tab });
  };

  if (authStatus === AuthStatus.LOADING) {
    return (
      <p className={styles.loading} role="status">
        Carregando sua conta…
      </p>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Salvos</h1>
        <p className={styles.subtitle}>
          Seus espaços culturais favoritos e os destinos que você já visitou.
        </p>
      </header>

      {!isAuthenticated ? (
        <AnonymousState />
      ) : (
        <>
          <Tabs active={active} onSelect={selectTab} idPrefix={idPrefix} />
          <div
            role="tabpanel"
            id={`${idPrefix}-panel-${active}`}
            aria-labelledby={`${idPrefix}-tab-${active}`}
            className={styles.panel}
          >
            {active === 'visitados' ? <VisitedPanel /> : <FavoritesPanel />}
          </div>
        </>
      )}
    </div>
  );
}
