import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './AuthContextValue';
import {
  getCurrentSession,
  signIn,
  signOut,
  signUp,
  submitPlayerScore,
} from '../services/supabaseService';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [pendingScore, setPendingScore] = useState(null);
  const [pendingScoreError, setPendingScoreError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [authNotice, setAuthNotice] = useState(null);

  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);

  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      try {
        const current = await getCurrentSession();
        if (!active) return;

        if (current?.error) {
          setAuthError(current.error.message || 'Não foi possível verificar a sessão.');
          return;
        }

        setSession(current?.session ?? null);
        setProfile(current?.profile ?? null);
      } catch (error) {
        if (active) {
          setAuthError(
            error instanceof Error
              ? error.message
              : 'Não foi possível verificar a sessão.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSession();

    return () => {
      active = false;
    };
  }, []);

  const persistPendingScore = async (
    scoreValue,
    activeSession = session,
    activeProfile = profile,
  ) => {
    if (!Number.isFinite(scoreValue) || scoreValue <= 0) {
      return { saved: false, pending: false };
    }

    if (!activeSession) {
      setPendingScore((current) => Math.max(current ?? 0, scoreValue));
      setPendingScoreError(null);
      return { saved: false, pending: true };
    }

    setPendingScoreError(null);
    const userDisplayName =
      activeProfile?.display_name ||
      activeSession.user?.user_metadata?.display_name ||
      activeSession.user?.email?.split('@')[0] ||
      'Jogador';

    let result;
    try {
      result = await submitPlayerScore({
        userId: activeSession.user.id,
        displayName: userDisplayName,
        score: scoreValue,
      });
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Não foi possível salvar sua pontuação.';
      setPendingScore(scoreValue);
      setPendingScoreError(message);
      return { saved: false, pending: false, error: { message } };
    }

    if (!result?.error) {
      setPendingScore(null);
    } else {
      setPendingScore(scoreValue);
      setPendingScoreError(
        result.error.message || 'Não foi possível salvar sua pontuação.'
      );
    }

    return {
      saved: !result?.error,
      pending: false,
      data: result,
      error: result?.error ?? null,
    };
  };

  const login = async ({ email, password }) => {
    const result = await signIn({ email, password });

    if (!result?.error && result.session) {
      setSession(result.session);
      setProfile(result.profile ?? null);
      setAuthError(null);

      const scoreResult = pendingScore
        ? await persistPendingScore(pendingScore, result.session, result.profile ?? null)
        : null;
      setAuthNotice(scoreResult?.error
        ? {
          type: 'error',
          message: 'Login realizado, mas não foi possível salvar a pontuação.',
        }
        : {
          type: 'success',
          message: scoreResult?.saved
            ? 'Login realizado e pontuação salva.'
            : 'Login realizado com sucesso. Você está conectado.',
        });
    }

    return result;
  };

  const register = async ({ email, password, displayName }) => {
    const result = await signUp({ email, password, displayName });

    if (!result?.error && result.session) {
      setSession(result.session);
      setProfile(result.profile ?? null);
      setAuthError(null);

      const scoreResult = pendingScore
        ? await persistPendingScore(pendingScore, result.session, result.profile ?? null)
        : null;
      setAuthNotice(scoreResult?.error
        ? {
          type: 'error',
          message: 'Conta criada, mas não foi possível salvar a pontuação.',
        }
        : {
          type: 'success',
          message: scoreResult?.saved
            ? 'Conta criada e pontuação salva.'
            : 'Conta criada e login realizado com sucesso.',
        });
    }

    return result;
  };

  const logout = async () => {
    const result = await signOut();
    if (result?.error) return result;

    setSession(null);
    setProfile(null);
    setPendingScore(null);
    setPendingScoreError(null);
    setAuthError(null);
    setAuthNotice(null);
    return result;
  };

  const registerScore = async (scoreValue) => {
    if (!session) {
      setPendingScore(scoreValue);
      return { saved: false, pending: true };
    }

    return persistPendingScore(scoreValue);
  };

  const value = {
    session,
    profile,
    pendingScore,
    pendingScoreError,
    setPendingScore,
    loading,
    authError,
    authNotice,
    clearAuthNotice,
    login,
    register,
    logout,
    registerScore,
    persistPendingScore,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
