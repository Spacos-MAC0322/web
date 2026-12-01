import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AuthProvider from './components/AuthProvider';
import Layout from './components/Layout';
import Acessibilidade from './pages/Acessibilidade';
import Descobrir from './pages/Descobrir';
import Explorar from './pages/Explorar';
import Lugar from './pages/Lugar';
import Login from './pages/Login';
import NaoEncontrada from './pages/NaoEncontrada';
import Privacidade from './pages/Privacidade';
import Roteiro from './pages/Roteiro';
import Rotas from './pages/Rotas';
import Salvos from './pages/Salvos';
import Sobre from './pages/Sobre';
import Termos from './pages/Termos';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Descobrir />} />
            <Route path="explorar" element={<Explorar />} />
            <Route path="rotas" element={<Rotas />} />
            <Route path="rotas/novo" element={<Roteiro />} />
            <Route path="rotas/:id" element={<Roteiro />} />
            <Route path="salvos" element={<Salvos />} />
            <Route path="lugar/:id" element={<Lugar />} />
            <Route path="login" element={<Login />} />
            <Route path="sobre" element={<Sobre />} />
            <Route path="termos" element={<Termos />} />
            <Route path="privacidade" element={<Privacidade />} />
            <Route path="acessibilidade" element={<Acessibilidade />} />
            {/* Qualquer outro endereço: mensagem e caminhos de volta, em vez de tela vazia. */}
            <Route path="*" element={<NaoEncontrada />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;