import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './IntroPage.css';

export function IntroPage({ phase, videoRef, onStart, onTransition }) {
  const { session, loading, authError } = useAuth();

  return (
    <section className="intro-screen">
      {(phase === 'inicio' || phase === 'video' || phase === 'transicao') && (
        <>
          <video
            ref={videoRef}
            className="video-inicio"
            src="/assets/videos/INICIO.mp4"
            loop
            playsInline
            onClick={onTransition}
          />

          {phase === 'transicao' && <div className="tela-escura" />}
        </>
      )}

      {phase === 'inicio' && (
        <div className="public-landing">
          <header className="public-header">
            <Link to="/" className="public-brand">Gincana Fighter</Link>
            <nav className="public-nav" aria-label="Navegação da conta">
              {loading ? (
                <span role="status">Verificando sessão...</span>
              ) : authError ? (
                <span role="alert">Não foi possível verificar sua sessão.</span>
              ) : session ? (
                <Link to="/perfil" className="public-link">Meu perfil</Link>
              ) : (
                <>
                  <Link to="/login" className="public-link">Entrar</Link>
                  <Link to="/cadastro" className="public-link public-link-primary">
                    Criar conta
                  </Link>
                </>
              )}
            </nav>
          </header>

          <div className="intro-copy">
            <p className="intro-eyebrow">Uma batalha de lendas brasileiras</p>
            <h1>Entre na arena do Gincana Fighter</h1>
            <p>
              Escolha seu personagem, desafie seus amigos e acompanhe sua
              pontuação nesta aventura inspirada no folclore brasileiro.
            </p>
          </div>

          <button className="botao-iniciar" onClick={onStart}>
            INICIAR
          </button>
        </div>
      )}
    </section>
  );
}
