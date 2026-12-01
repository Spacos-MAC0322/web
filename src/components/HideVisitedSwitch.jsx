// src/components/HideVisitedSwitch.jsx
// Chave "Ocultar locais já visitados" (issue #57, user story #5), na busca da Explorar e
// no "Fora do óbvio" da Descobrir. Só faz sentido com login: quem usa decide mostrar.
// role="switch": leitores de tela anunciam "ligado/desligado"; espaço ou Enter alterna.
import { useId } from 'react';
import { useVisited } from '../hooks/useVisited';
import styles from './HideVisitedSwitch.module.css';

export default function HideVisitedSwitch({ checked, onChange, className = '' }) {
  const { visited } = useVisited();
  const hintId = useId();
  const count = visited.length;
  const hint =
    count === 0
      ? 'Você ainda não marcou nenhum lugar como visitado.'
      : `${count} ${count === 1 ? 'lugar visitado fica' : 'lugares visitados ficam'} de fora.`;
  return (
    <div className={`${styles.row} ${className}`.trim()}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={checked ? hintId : undefined}
        className={`${styles.switch} ${checked ? styles.on : ''}`.trim()}
        onClick={() => onChange(!checked)}
      >
        <span className={styles.track} aria-hidden="true">
          <span className={styles.thumb} />
        </span>
        <span className={styles.label}>Ocultar locais já visitados</span>
      </button>
      {checked && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}
