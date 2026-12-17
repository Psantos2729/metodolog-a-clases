import { Navigate } from 'react-router-dom';
import { Logo } from '@/app/Layout';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from './AuthProvider';

export function LoginPage() {
  const { session, signInWithGoogle } = useAuth();
  if (session) return <Navigate to="/" replace />;

  return (
    <main className="login">
      <div className="login__card">
        <div className="brand">
          <Logo />
          <span>Metodología</span>
        </div>
        <h1>Tus clases, tareas y notas en un solo lugar</h1>
        {!isSupabaseConfigured && (
          <p className="warn">Falta conectar Supabase: copia .env.example como .env.local y llena los datos.</p>
        )}
        <button type="button" className="btn btn--acc" onClick={signInWithGoogle} disabled={!isSupabaseConfigured}>
          Entrar con Google
        </button>
      </div>
    </main>
  );
}
