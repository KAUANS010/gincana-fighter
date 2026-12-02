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
            className={`video-inicio${phase === 'inicio' ? ' video-inicio-hidden' : ''}`}
            src="/assets/videos/INICIO.mp4"
            loop
            playsInline
            preload={phase === 'inicio' ? 'none' : 'auto'}
            onClick={onTransition}
          />

          {phase === 'transicao' && <div className="tela-escura" />}
        </>
      )}

      {phase === 'inicio' && (
        <div className="public-landing">
          <header className="public-header">
            <Link to="/" className="public-brand" aria-label="Gincana Fighter - início">
              <span className="public-brand-mark" aria-hidden="true">GF</span>
              <span className="public-brand-name">
                <strong>GINCANA</strong>
                <small>FIGHTER</small>
              </span>
            </Link>

            <p className="public-header-note">
              <span aria-hidden="true" />
              ARENA ABERTA · JOGO LOCAL
            </p>

            <nav className="public-nav" aria-label="Navegação da conta">
              {loading ? (
                <span className="public-auth-status" role="status">
                  <span aria-hidden="true" />
                  Verificando sessão
                </span>
              ) : authError ? (
                <span className="public-auth-status public-auth-error" role="alert">
                  Sessão indisponível
                </span>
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

          <main className="intro-main">
            <section className="intro-copy">
              <p className="intro-eyebrow">
                <span aria-hidden="true" />
                FOLCLORE BRASILEIRO · ARCADE FIGHTER
              </p>
              <h1>
                O folclore
                <span> entrou na luta.</span>
              </h1>
              <p className="intro-description">
                Lendas brasileiras se encontram na arena. Escolha seu lutador,
                desafie alguém ao seu lado e descubra quem domina o ringue.
              </p>

              <div className="intro-actions">
                <button type="button" className="botao-iniciar" onClick={onStart}>
                  <span>INICIAR PARTIDA</span>
                  <span className="intro-start-arrow" aria-hidden="true">→</span>
                </button>
                <Link
                  to="/ranking"
                  state={{ returnTo: '/' }}
                  className="intro-ranking-link"
                >
                  VER RANKING
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>

              <div className="intro-highlights" aria-label="Sobre o jogo">
                <div>
                  <strong>02</strong>
                  <span>jogadores locais</span>
                </div>
                <div>
                  <strong>04</strong>
                  <span>arenas para lutar</span>
                </div>
                <div>
                  <strong>MD3</strong>
                  <span>melhor de 3</span>
                </div>
              </div>
            </section>

            <section className="intro-arena" aria-label="Conheça os lutadores">
              <div className="intro-arena-glow" aria-hidden="true" />
              <div className="intro-arena-grid" aria-hidden="true" />
              <div className="intro-arena-floor" aria-hidden="true" />

              <article className="intro-fighter-card intro-fighter-boto">
                <img
                  src="/assets/personagens/boto/1-parado.png"
                  alt="Boto cor-de-rosa, lutador da arena"
                  draggable="false"
                />
                <div className="intro-fighter-name">
                  <span>01 · GUARDIÃO DAS ÁGUAS</span>
                  <strong>BOTO</strong>
                </div>
              </article>

              <div className="intro-versus-mark" aria-hidden="true">VS</div>

              <article className="intro-fighter-card intro-fighter-lobisomem">
                <img
                  src="/assets/personagens/lobisomem/1-parado.png"
                  alt="Lobisomem, lutador da arena"
                  draggable="false"
                />
                <div className="intro-fighter-name">
                  <span>02 · A LENDA DA NOITE</span>
                  <strong>LOBISOMEM</strong>
                </div>
              </article>
            </section>
          </main>

          <footer className="intro-bottomline">
            <span>APERTE START E ENTRE NA DISPUTA</span>
            <span className="intro-bottomline-right">FEITO DE LENDA. PRONTO PRA LUTA.</span>
          </footer>
        </div>
      )}
    </section>
  );
}
