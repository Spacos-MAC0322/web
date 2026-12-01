// src/components/VisitedButton.jsx
// Botão "Já visitei" (issue #82, user story #18), ao lado do Favoritar nos cards e na
// página do espaço. Mesmas variantes do FavoriteButton: "icon" (só o check, nos cards) e
// "pill" (check + rótulo, na página de detalhes). Sem login, leva ao /login e volta.
import { useLocation, useNavigate } from 'react-router-dom';
import { useVisited } from '../hooks/useVisited';
import styles from './VisitedButton.module.css';

function CheckIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={styles.icon}
    >
      <polyline points="4 12.5 9.5 18 20 6.5" />
    </svg>
  );
}

export default function VisitedButton({ placeId, placeName, variant = 'icon', className = '' }) {
  const { isAuthenticated, isVisited, isPending, toggleVisited } = useVisited();
  const navigate = useNavigate();
  const location = useLocation();

  const active = isAuthenticated && isVisited(placeId);
  const target = placeName ? ` ${placeName}` : '';
  const ariaLabel = active
    ? `Desmarcar${target} como visitado`
    : `Marcar${target} como visitado`;

  async function handleClick(event) {
    // O card inteiro é clicável: o clique no botão não pode abrir o espaço.
    event.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    try {
      await toggleVisited(placeId);
    } catch {
      // Em caso de falha, o botão continua no estado anterior.
    }
  }

  const variantClass = variant === 'pill' ? styles.pill : styles.iconButton;
  return (
    <button
      type="button"
      className={`${variantClass} ${active ? styles.active : ''} ${className}`.trim()}
      aria-label={ariaLabel}
      aria-pressed={active}
      disabled={isPending(placeId)}
      onClick={handleClick}
    >
      <CheckIcon />
      {variant === 'pill' && (
        <span className={styles.label}>{active ? 'Visitado' : 'Já visitei'}</span>
      )}
    </button>
  );
}
