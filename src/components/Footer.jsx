// src/components/Footer.jsx
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.leftColumn}>
          <Link to="/sobre" className={styles.primaryLink}>
            Sobre nós
          </Link>
          <Link to="/login" className={styles.primaryLink}>
            Entrar
          </Link>
        </div>

        <div className={styles.rightColumn}>
          <div className={styles.socialRow}>
            <span className={styles.socialLabel}>Código aberto:</span>
            <div className={styles.socialIcons}>
              <a
                href="https://github.com/Spacos-MAC0322"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialBtn}
                aria-label="Spaços no GitHub (abre em nova aba)"
              >
                <svg viewBox="0 0 24 24" className={styles.iconSvg} aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49l-.01-1.7c-2.78.62-3.37-1.37-3.37-1.37-.46-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9l-.01 2.81c0 .27.18.59.69.49A10.24 10.24 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z"
                  />
                </svg>
              </a>
            </div>
          </div>

          <div className={styles.legalRow}>
            <Link to="/termos" className={styles.legalLink}>
              Termos e Serviços
            </Link>
            <span className={styles.separator}>-</span>
            <Link to="/privacidade" className={styles.legalLink}>
              Política de Privacidade
            </Link>
            <span className={styles.separator}>-</span>
            <Link to="/acessibilidade" className={styles.legalLink}>
              Política de Acessibilidade
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}