import React, { useState } from 'react';
import { Shield, Dumbbell, User, ShieldAlert, KeyRound, Sun, Moon } from 'lucide-react';
import { UserSession } from '../types';

interface LoginProps {
  onLoginSuccess: (session: UserSession) => void;
  onBack?: () => void;
  theme?: 'light' | 'dark';
  setTheme?: (theme: 'light' | 'dark') => void;
}

export default function Login({ onLoginSuccess, onBack, theme, setTheme }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Fallo al iniciar sesión.');
      }

      onLoginSuccess(data);
    } catch (err: any) {
      setError(err.message || 'Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleSandboxLogin = async (role: 'admin' | 'trainer' | 'client') => {
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sandboxRole: role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Fallo en inicio de sesión Sandbox.');
      }

      onLoginSuccess(data);
    } catch (err: any) {
      setError(err.message || 'Error al conectar con la base de datos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-default text-text-primary flex flex-col items-center justify-center p-4 relative overflow-hidden select-none transition-colors duration-300">
      {/* Soft executive light/dark accents (no harsh glow effects) */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[200px] rounded-full bg-primary/10 opacity-30 filter blur-[100px] pointer-events-none" />

      {/* Theme Quick Toggle (top right absolute) */}
      {setTheme && theme && (
        <button
          type="button"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          className="absolute top-4 right-4 p-2.5 rounded-lg border border-border-thin bg-bg-paper text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800/60 transition shadow-xs cursor-pointer z-50"
          title="Alternar Tema"
        >
          {theme === 'light' ? (
            <Moon className="w-4 h-4 text-slate-700" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500" />
          )}
        </button>
      )}

      <div className="w-full max-w-md bg-bg-paper border border-border-thin rounded-2xl p-8 shadow-sm relative z-10 transition-all duration-300 hover:border-primary/20">
        {onBack && (
          <button
            onClick={onBack}
            type="button"
            className="absolute top-4 left-4 text-[9px] font-mono font-bold uppercase tracking-wider text-text-secondary hover:text-primary flex items-center gap-1 transition cursor-pointer bg-transparent border-none outline-none"
          >
            ← Volver a Inicio
          </button>
        )}
        
        {/* Shield Logo with Executive Celeste Accents */}
        <div className="flex flex-col items-center mb-6 mt-2">
          <div className="w-12 h-12 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center shadow-xs mb-3">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-text-primary mb-0.5">
            BODY<span className="text-primary"> SOLID</span>
          </h1>
          <p className="text-[10px] text-text-secondary uppercase tracking-widest font-mono font-bold">
            Portal de Control & Gestión
          </p>
        </div>

        {/* Dynamic Errors */}
        {error && (
          <div className="mb-6 p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-lg text-xs flex items-start gap-2 animate-fadeIn">
            <ShieldAlert className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Regular Interactive Form */}
        <form onSubmit={handleCredentialsLogin} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1.5 font-mono">
              Usuario de Acceso
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
                <User className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ej. carlos_admin"
                className="w-full bg-bg-default border border-border-thin text-text-primary rounded-lg py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1.5 font-mono">
              Contraseña
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
                <KeyRound className="w-4.5 h-4.5" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-bg-default border border-border-thin text-text-primary rounded-lg py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-hover text-white font-extrabold rounded-lg py-3 shadow-xs transition duration-150 text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Dumbbell className="w-4 h-4" />
            <span>{loading ? 'Cargando...' : 'Iniciar Sesión'}</span>
          </button>
        </form>

        {/* Separator */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-border-thin"></div>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase">
            <span className="bg-bg-paper px-3 text-text-secondary font-mono font-bold">Modo Sandbox Activo</span>
          </div>
        </div>

        {/* Sandbox Access Buttons */}
        <div className="space-y-1.5">
          <p className="text-[10px] text-text-secondary text-center mb-2 font-mono">
            Accede instantáneamente con un clic:
          </p>

          <button
            type="button"
            onClick={() => handleSandboxLogin('admin')}
            className="w-full bg-bg-default border border-border-thin hover:border-primary/40 text-text-primary rounded-lg py-2 px-3.5 text-xs font-bold flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-800 transition group"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>Carlos (Admin)</span>
            </div>
            <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded bg-primary-light border border-primary/20 text-primary">
              Administrar
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSandboxLogin('trainer')}
            className="w-full bg-bg-default border border-border-thin hover:border-primary/40 text-text-primary rounded-lg py-2 px-3.5 text-xs font-bold flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-800 transition group"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Esteban (Profesor)</span>
            </div>
            <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
              Asignar Rutina
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSandboxLogin('client')}
            className="w-full bg-bg-default border border-border-thin hover:border-primary/40 text-text-primary rounded-lg py-2 px-3.5 text-xs font-bold flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-800 transition group"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Marcos (Socio)</span>
            </div>
            <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/20 border border-amber-500/20 text-amber-600 dark:text-amber-400">
              Ver Mis Fichas
            </span>
          </button>
        </div>

        {/* Footer */}
        <p className="text-[9px] text-center text-text-secondary mt-6 font-mono font-bold uppercase tracking-wider">
          BODY SOLID SYSTEM v3.5 • DEEP PERFORMANCE
        </p>
      </div>
    </div>
  );
}
