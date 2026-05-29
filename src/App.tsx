import React, { useEffect, useState } from 'react';
import { UserSession } from './types';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import DashboardHome from './components/DashboardHome';
import MembersCrud from './components/MembersCrud';
import TrainerPanel from './components/TrainerPanel';
import ClientPanel from './components/ClientPanel';
import AccessHistorial from './components/AccessHistorial';
import SubscriptionAndPayments from './components/SubscriptionAndPayments';
import CajaYTransacciones from './components/CajaYTransacciones';
import TrainerNutrition from './components/TrainerNutrition';
import ClientNutrition from './components/ClientNutrition';
import ClientAchievements from './components/ClientAchievements';
import NotificationBell from './components/NotificationBell';
import { Dumbbell, Sun, Moon } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [ready, setReady] = useState(false);
  const [isLoginRequested, setIsLoginRequested] = useState(false);
  
  // Dynamic theme support (light / dark)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('body-solid-theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });

  useEffect(() => {
    localStorage.setItem('body-solid-theme', theme);
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    // Restaurar sesión de localStorage al cargar la app
    const saved = localStorage.getItem('body-solid-session');
    if (saved) {
      try {
        const parsed: UserSession = JSON.parse(saved);
        setSession(parsed);
      } catch (err) {
        console.error('Error parsing session:', err);
        localStorage.removeItem('body-solid-session');
      }
    }
    setReady(true);
  }, []);

  const handleLoginSuccess = (userSession: UserSession) => {
    localStorage.setItem('body-solid-session', JSON.stringify(userSession));
    setSession(userSession);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('body-solid-session');
    setSession(null);
    setActiveTab('dashboard');
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-bg-default text-text-primary flex flex-col items-center justify-center transition-colors duration-200">
        <Dumbbell className="w-10 h-10 text-primary animate-spin mb-3" />
        <span className="font-mono text-text-secondary text-xs">Cargando Body Solid Gym Portal...</span>
      </div>
    );
  }

  // Vista desautorizada o login
  if (!session) {
    if (isLoginRequested) {
      return (
        <Login 
          theme={theme}
          setTheme={setTheme}
          onLoginSuccess={(userSession) => {
            handleLoginSuccess(userSession);
            setIsLoginRequested(false);
          }} 
          onBack={() => setIsLoginRequested(false)} 
        />
      );
    }
    return (
      <LandingPage 
        theme={theme} 
        setTheme={setTheme} 
        onNavigateToLogin={() => setIsLoginRequested(true)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-bg-default text-text-primary flex transition-colors duration-300">
      {/* Sidebar de rol dinámico */}
      <Sidebar 
        session={session} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
        theme={theme}
      />

      {/* Main Panel Content Layout */}
      <main className="flex-1 ml-64 p-8 relative min-h-screen print:ml-0 print:p-0 print:bg-white">
        
        {/* Subtle executive celeste light accent (no high glowing glow) */}
        <div className="absolute top-0 right-0 w-[400px] h-[250px] rounded-full bg-primary/10 opacity-30 filter blur-[120px] pointer-events-none print:hidden" />

        {/* Top bar control menu for premium experience (theme toggle) */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-border-thin relative z-40 print:hidden">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-primary">
              Body Solid Elite Panel
            </span>
            <h2 className="text-xs font-semibold text-text-secondary font-mono mt-0.5">
              Portal: {activeTab.replace('-', ' ').toUpperCase()}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Real-time Empathetic Notification System */}
            <NotificationBell clientId={session.id} />

            <button
              type="button"
              onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
              className="p-2 px-3 rounded-lg border border-border-thin bg-bg-paper text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800/50 transition duration-150 cursor-pointer flex items-center gap-2 text-xs font-mono font-bold shadow-sm"
              title="Alternar Modo Claro / Modo Oscuro"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4 text-slate-700" />
                  <span>Modo Oscuro</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-amber-500 animate-spin-slow" />
                  <span>Modo Claro</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto relative z-10">
          {activeTab === 'dashboard' && (
            <DashboardHome session={session} setActiveTab={setActiveTab} />
          )}

          {activeTab === 'miembros' && session.rol === 'admin' && (
            <MembersCrud />
          )}

          {activeTab === 'admin-payments' && session.rol === 'admin' && (
            <CajaYTransacciones />
          )}

          {activeTab === 'trainer-rutinas' && session.rol === 'trainer' && (
            <TrainerPanel />
          )}

          {activeTab === 'trainer-nutrition' && session.rol === 'trainer' && (
            <TrainerNutrition />
          )}

          {activeTab === 'client-rutinas' && session.rol === 'client' && (
            <ClientPanel session={session} appActiveTab={activeTab} />
          )}

          {activeTab === 'client-nutrition' && session.rol === 'client' && (
            <ClientNutrition session={session} />
          )}

          {activeTab === 'client-achievements' && session.rol === 'client' && (
            <ClientAchievements session={session} />
          )}

          {activeTab === 'mi-progreso' && session.rol === 'client' && (
            <ClientPanel session={session} appActiveTab={activeTab} />
          )}

          {activeTab === 'client-payments' && session.rol === 'client' && (
            <SubscriptionAndPayments session={session} />
          )}

          {activeTab === 'historial-accesos' && (session.rol === 'admin' || session.rol === 'trainer' || false) && (
            <AccessHistorial />
          )}
        </div>
      </main>
    </div>
  );
}
