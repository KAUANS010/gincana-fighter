import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export function ProtectedPage() {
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
      await persistPendingScore(pendingScore);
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
      <section className="room-screen">
        <div className="panel" role="status" aria-live="polite">
          <p className="eyebrow">Área protegida</p>
          <h1>Verificando sua sessão...</h1>
        </div>
      </section>
    );
  }

  if (authError) {
    return (
      <section className="room-screen">
        <div className="panel">
          <p className="eyebrow">Área protegida</p>
          <h1>Não foi possível verificar sua sessão</h1>
          <p role="alert">{authError}</p>
          <Link to="/" className="room-button">Voltar à página inicial</Link>
        </div>
      </section>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return (
    <section className="room-screen">
      <div className="panel protected-panel">
        <p className="eyebrow">Área protegida</p>
        <h1>Bem-vindo</h1>
        <p>Você está autenticado como {profile?.display_name || session.user?.email}.</p>
        <p className="session-info">Sessão ativa: {session.user?.email}</p>

        {pendingScoreError && (
          <div>
            <p role="alert">
              Sua pontuação ainda não foi salva: {pendingScoreError}
            </p>
            {scoreRetryError && <p role="alert">{scoreRetryError}</p>}
            <button
              type="button"
              className="button secondary"
              onClick={handleRetryScore}
              disabled={retryingScore}
            >
              {retryingScore ? 'Salvando...' : 'Tentar salvar pontuação novamente'}
            </button>
          </div>
        )}
        {logoutError && <p role="alert">{logoutError}</p>}
        <button
          type="button"
          className="button secondary"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? 'Saindo...' : 'Sair'}
        </button>
        <Link to="/menu" className="room-button">Voltar ao menu</Link>
      </div>
    </section>
  );
}
