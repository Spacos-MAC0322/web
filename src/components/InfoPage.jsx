// src/components/InfoPage.jsx
// Moldura das páginas institucionais do rodapé (issue #115): título, introdução, seções de
// texto e, opcionalmente, a data da última atualização do texto.
import styles from './InfoPage.module.css';

export const ISSUES_URL = 'https://github.com/Spacos-MAC0322/spacos-mac0332/issues';

export default function InfoPage({ title, intro, updatedAt, children }) {
  return (
    <article className={styles.page} aria-labelledby="info-page-title">
      <header className={styles.header}>
        <h1 id="info-page-title" className={styles.title}>
          {title}
        </h1>
        {intro && <p className={styles.intro}>{intro}</p>}
        {updatedAt && <p className={styles.updated}>Última atualização: {updatedAt}</p>}
      </header>
      <div className={styles.content}>{children}</div>
    </article>
  );
}

// Uma seção com título de nível 2, para o leitor de tela navegar pelos tópicos.
export function InfoSection({ title, children }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

// Link externo que abre em outra aba e avisa isso a quem usa leitor de tela.
export function ExternalLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="visually-hidden"> (abre em nova aba)</span>
    </a>
  );
}
