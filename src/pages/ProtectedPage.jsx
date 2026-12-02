import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { fetchPlayerRecord } from '../services/supabaseService';
import './ProtectedPage.css';

export function ProtectedPage({ onReturnToIntro }) {
  const {
    session,
    logout,
    profile,
    loading,
    authError,
    pendingScore,
    pendingScoreError,
    persistPendingScore,
  } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const [retryingScore, setRetryingScore] = useState(false);
  const [scoreRetryError, setScoreRetryError] = useState('');
  const [playerRecord, setPlayerRecord] = useState(null);
  const [recordLoading, setRecordLoading] = useState(true);
  const [recordError, setRecordError] = useState('');
  const [recordAttempt, setRecordAttempt] = useState(0);

  const userId = session?.user?.id;
  const email = session?.user?.email || 'E-mail indisponível';
  const displayName = profile?.display_name
    || session?.user?.user_metadata?.display_name
    || session?.user?.email?.split('@')[0]
    || 'Jogador';
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();

  useEffect(() => {
    if (!userId) return undefined;

    let active = true;
    const loadPlayerRecord = async () => {
      setRecordLoading(true);
      setRecordError('');

      try {
        const result = await fetchPlayerRecord(userId);
        if (result?.error) {
          throw new Error(result.error.message || 'Não foi possível carregar seu recorde.');
        }

        if (active) setPlayerRecord(result?.data ?? null);
      } catch (error) {
        console.error('Erro ao carregar recorde do jogador:', error);
        if (active) {
          setPlayerRecord(null);
          setRecordError('Não foi possível carregar seu recorde agora.');
        }
      } finally {
        if (active) setRecordLoading(false);
      }
    };

    loadPlayerRecord();
    return () => {
      active = false;
    };
  }, [recordAttempt, userId]);

  const handleLogout = async () => {
    setLogoutError('');
    setLoggingOut(true);

    try {
      const result = await logout();
      if (result?.error) {
        setLogoutError(result.error.message || 'Não foi possível sair da conta.');
        return;
      }

      navigate('/login', { replace: true });
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : 'Não foi possível sair da conta.'
      );
    } finally {
      setLoggingOut(false);
    }
  };

  const handleRetryScore = async () => {
    setScoreRetryError('');
    setRetryingScore(true);

    try {
      const result = await persistPendingScore(pendingScore);
      if (result?.error) {
        setScoreRetryError(result.error.message || 'Não foi possível salvar sua pontuação.');
      } else if (result?.saved) {
        setRecordAttempt((attempt) => attempt + 1);
      }
    } catch (error) {
      setScoreRetryError(
        error instanceof Error ? error.message : 'Não foi possível salvar sua pontuação.'
      );
    } finally {
      setRetryingScore(false);
    }
  };

  if (loading) {
    return (
      <section className="profile-screen profile-state-screen">
        <div className="profile-state-card" role="status" aria-live="polite">
          <p className="profile-eyebrow">Área do jogador</p>
          <h1>Verificando sua sessão...</h1>
        </div>
      </section>
    );
  }

  if (authError) {
    return (
      <section className="profile-screen profile-state-screen">
        <div className="profile-state-card">
          <p className="profile-eyebrow">Área do jogador</p>
          <h1>Não foi possível verificar sua sessão</h1>
          <p role="alert">{authError}</p>
          <Link to="/" className="profile-button">Voltar à página inicial</Link>
        </div>
      </section>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return (
    <section className="profile-screen">
      <div className="profile-shell">
        <header className="profile-header">
          <button
            type="button"
            className="profile-brand"
            aria-label="Voltar à introdução"
            onClick={onReturnToIntro}
          >
            <span className="profile-brand-mark" aria-hidden="true">GF</span>
            <span className="profile-brand-name">
              <strong>GINCANA</strong>
              <small>FIGHTER</small>
            </span>
          </button>

          <p className="profile-session-status">
            <span aria-hidden="true" />
            SESSÃO ATIVA
          </p>

          <nav className="profile-nav" aria-label="Navegação do perfil">
            <Link to="/menu">Jogo</Link>
            <Link to="/ranking" state={{ returnTo: '/perfil' }}>Ranking</Link>
          </nav>
        </header>

        <main className="profile-main">
          <section className="profile-hero">
            <div className="profile-welcome">
              <p className="profile-eyebrow">
                <span aria-hidden="true" />
                FICHA DO LUTADOR
              </p>
              <h1>
                Bem-vindo à
                <span> arena, {displayName}.</span>
              </h1>
              <p className="profile-description">
                Sua conta está conectada. Confira seu recorde, acompanhe o ranking
                e prepare-se para voltar à disputa.
              </p>
              <div className="profile-welcome-tag">
                <span aria-hidden="true">✦</span>
                LENDAS BRASILEIRAS. DESAFIOS DE VERDADE.
              </div>
            </div>

            <aside className="profile-fighter-card" aria-label={`Cartão de ${displayName}`}>
              <div className="profile-fighter-card-top">
                <span className="profile-initials">{initials}</span>
                <span className="profile-card-status">
                  <small>STATUS</small>
                  <strong>ONLINE</strong>
                </span>
              </div>
              <img
                src="/assets/personagens/boto/1-parado.png"
                alt=""
                aria-hidden="true"
                draggable="false"
              />
              <div className="profile-fighter-card-name">
                <small>JOGADOR DA ARENA</small>
                <strong>{displayName}</strong>
              </div>
            </aside>
          </section>

          <section className="profile-overview" aria-label="Resumo da conta">
            <article className="profile-overview-card profile-record-card">
              <div className="profile-card-icon" aria-hidden="true">★</div>
              <div>
                <p>RECORDE PESSOAL</p>
                <strong className="profile-record-value">
                  {recordLoading
                    ? '...'
                    : recordError
                      ? '—'
                      : playerRecord
                        ? playerRecord.score.toLocaleString('pt-BR')
                        : '—'}
                  {playerRecord && !recordLoading && !recordError && <small>PTS</small>}
                </strong>
                <span>
                  {recordLoading
                    ? 'Consultando sua pontuação salva'
                    : recordError
                      ? 'Não foi possível consultar seu recorde'
                      : playerRecord
                        ? 'Sua melhor marca registrada'
                        : 'Jogue uma partida para registrar pontos'}
                </span>
              </div>
              {recordError && (
                <button
                  type="button"
                  className="profile-retry-record"
                  onClick={() => setRecordAttempt((attempt) => attempt + 1)}
                  disabled={recordLoading}
                >
                  Tentar novamente
                </button>
              )}
            </article>

            <article className="profile-overview-card profile-account-card">
              <div className="profile-card-icon" aria-hidden="true">@</div>
              <div>
                <p>CONTA CONECTADA</p>
                <strong className="profile-account-name">{displayName}</strong>
                <span>{email}</span>
              </div>
              <span className="profile-online-indicator" aria-label="Conta ativa" />
            </article>
          </section>

          {pendingScoreError && pendingScore != null && (
            <section className="profile-score-alert">
              <div>
                <p className="profile-alert-title" role="alert">
                  Sua pontuação de {pendingScore.toLocaleString('pt-BR')} pontos ainda não foi salva.
                </p>
                <p>{pendingScoreError}</p>
                {scoreRetryError && <p role="alert">{scoreRetryError}</p>}
              </div>
              <button
                type="button"
                className="profile-button profile-button-alert"
                onClick={handleRetryScore}
                disabled={retryingScore}
              >
                {retryingScore ? 'Salvando...' : 'Tentar salvar'}
              </button>
            </section>
          )}

          <section className="profile-next-steps" aria-labelledby="profile-next-title">
            <div className="profile-section-heading">
              <div>
                <p className="profile-eyebrow">PRÓXIMOS PASSOS</p>
                <h2 id="profile-next-title">O que vamos fazer?</h2>
              </div>
              <span>ESCOLHA SEU PRÓXIMO DESAFIO</span>
            </div>

            <div className="profile-action-grid">
              <Link to="/menu" className="profile-action-card profile-action-primary">
                <span className="profile-action-icon" aria-hidden="true">▶</span>
                <span className="profile-action-copy">
                  <strong>Voltar à arena</strong>
                  <small>Escolha os lutadores e comece uma partida.</small>
                </span>
                <span className="profile-action-arrow" aria-hidden="true">→</span>
              </Link>

              <Link
                to="/ranking"
                state={{ returnTo: '/perfil' }}
                className="profile-action-card"
              >
                <span className="profile-action-icon" aria-hidden="true">★</span>
                <span className="profile-action-copy">
                  <strong>Ver ranking</strong>
                  <small>Compare sua marca com outros jogadores.</small>
                </span>
                <span className="profile-action-arrow" aria-hidden="true">→</span>
              </Link>

              <Link to="/tutorial" className="profile-action-card">
                <span className="profile-action-icon" aria-hidden="true">?</span>
                <span className="profile-action-copy">
                  <strong>Rever o tutorial</strong>
                  <small>Confira os controles antes da próxima luta.</small>
                </span>
                <span className="profile-action-arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          </section>

          <footer className="profile-footer">
            <p>Gincana Fighter <span>·</span> A arena das lendas brasileiras</p>
            <div>
              {logoutError && <p className="profile-logout-error" role="alert">{logoutError}</p>}
              <button
                type="button"
                className="profile-logout-button"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? 'Saindo...' : 'Sair da conta'}
              </button>
            </div>
          </footer>
        </main>
      </div>
    </section>
  );
}
