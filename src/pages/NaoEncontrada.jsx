// src/pages/NaoEncontrada.jsx
// Página para endereços que não existem (rota "*", issue #115): em vez de uma tela vazia,
// explica o que houve e oferece caminhos de volta.
import { Link } from 'react-router-dom';
import styles from './NaoEncontrada.module.css';

export default function NaoEncontrada() {
  return (
    <section className={styles.page} aria-labelledby="nao-encontrada-titulo">
      <h1 id="nao-encontrada-titulo" className={styles.title}>
        Página não encontrada
      </h1>
      <p className={styles.text}>
        O endereço pode estar incorreto ou a página não existe mais.
      </p>
      <div className={styles.actions}>
        <Link to="/" className={styles.primary}>
          Ir para o início
        </Link>
        <Link to="/explorar" className={styles.secondary}>
          Explorar espaços
        </Link>
      </div>
    </section>
  );
}
