import React from 'react';
import { 
  Dumbbell, 
  Clock, 
  ChevronRight, 
  Award, 
  Calendar, 
  Users, 
  Activity, 
  ShieldCheck, 
  Sparkles,
  Crown,
  TrendingUp,
  CreditCard,
  Flame,
  Sun,
  Moon
} from 'lucide-react';

interface LandingPageProps {
  onNavigateToLogin: () => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export default function LandingPage({ onNavigateToLogin, theme, setTheme }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-bg-default text-text-primary selection:bg-primary selection:text-white overflow-x-hidden font-sans relative transition-colors duration-300">
      
      {/* Soft gradient decor matching Stripe/Linear style (No harsh neons) */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[300px] rounded-full bg-primary/10 opacity-40 filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-[400px] h-[300px] rounded-full bg-primary/5 opacity-30 filter blur-[150px] pointer-events-none" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-bg-default/80 border-b border-border-thin transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span className="font-mono font-black text-base tracking-wider text-text-primary">BODY <span className="text-primary">SOLID</span></span>
              <span className="block text-[8px] tracking-widest text-text-secondary uppercase font-mono font-bold">Elite Physical Performance</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-mono font-bold tracking-wider text-text-secondary">
            <a href="#bento" className="hover:text-primary duration-200">TECNOLOGÍA</a>
            <a href="#planes" className="hover:text-primary duration-200">MEMBRESÍAS</a>
            <a href="#contacto" className="hover:text-primary duration-200">CONTACTO</a>
          </nav>

          <div className="flex items-center gap-4">
            {/* Sun/Moon Toggle in Header */}
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="p-2 rounded-lg border border-border-thin bg-bg-paper text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800/60 transition duration-150 cursor-pointer"
              title="Alternar Tema"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-slate-700" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>

            <button
              onClick={onNavigateToLogin}
              className="px-4 py-2 bg-primary hover:bg-primary-hover text-white font-extrabold text-xs uppercase tracking-widest rounded-lg transition duration-150 shadow-sm cursor-pointer"
            >
              Portal Miembros
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-light border border-primary/15 rounded-full text-[10px] font-mono font-bold text-primary uppercase tracking-widest mb-6">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>Ecosistema de Fuerza & Biomecánica Premium</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-sans font-black tracking-tight text-text-primary max-w-4xl leading-tight">
          Entrena bajo una <span className="text-primary">arquitectura</span> de alto rendimiento.
        </h1>

        <p className="text-text-secondary text-sm sm:text-base max-w-2xl mt-6 leading-relaxed font-sans">
          Descubre un nuevo estándar deportivo. Visualización biológica de cargas, control de asistencia por hardware simulado y planes de musculación de élite actualizados en tiempo real.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mt-10 w-full sm:w-auto">
          <button
            onClick={onNavigateToLogin}
            className="w-full sm:w-auto px-8 py-4 bg-primary hover:bg-primary-hover text-white font-black text-xs uppercase tracking-widest rounded-lg shadow-sm transition duration-150 cursor-pointer"
          >
            Empezar Ahora
          </button>
          <button
            onClick={onNavigateToLogin}
            className="w-full sm:w-auto px-8 py-4 bg-bg-paper hover:bg-neutral-100 dark:hover:bg-neutral-800 text-text-primary font-black text-xs uppercase tracking-widest rounded-lg border border-border-thin transition duration-150 text-center cursor-pointer"
          >
            Portal Miembros
          </button>
        </div>

        {/* Floating Metrics Badge in Hero */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl mt-16 p-6 bg-bg-paper border border-border-thin rounded-2xl shadow-sm transition-colors duration-200">
          <div className="p-2 text-center">
            <span className="block text-2xl sm:text-3xl font-black text-primary font-mono">1.2k+</span>
            <span className="text-[10px] uppercase font-mono tracking-wider text-text-secondary mt-1 block">Miembros Certificados</span>
          </div>
          <div className="p-2 text-center border-l border-border-thin">
            <span className="block text-2xl sm:text-3xl font-black text-text-primary font-mono">12+</span>
            <span className="text-[10px] uppercase font-mono tracking-wider text-text-secondary mt-1 block">Racks de Potencia</span>
          </div>
          <div className="p-2 text-center border-l border-border-thin">
            <span className="block text-2xl sm:text-3xl font-black text-primary font-mono">24/7</span>
            <span className="text-[10px] uppercase font-mono tracking-wider text-text-secondary mt-1 block">Autoservicio Integrado</span>
          </div>
          <div className="p-2 text-center border-l border-border-thin">
            <span className="block text-2xl sm:text-3xl font-black text-text-primary font-mono">100%</span>
            <span className="text-[10px] uppercase font-mono tracking-wider text-text-secondary mt-1 block">Plan Premium Solid</span>
          </div>
        </div>
      </section>

      {/* Bento Grid Services Section */}
      <section id="bento" className="py-20 px-6 bg-bg-paper border-y border-border-thin transition-colors duration-200 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center md:text-left mb-12">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-primary">ARQUITECTURA DE SOFTWARE & DEPORTE</span>
            <h2 className="text-3xl sm:text-5xl font-black text-text-primary mt-2">Plataforma Tecnológica Integrada</h2>
            <p className="text-sm text-text-secondary mt-2 max-w-xl font-sans">
              Cuatro pilares de automatización diseñados para optimizar tu estadía y brindarte un control analítico sobre cada entrenamiento.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Bento Card 1: Control de Accesos */}
            <div className="md:col-span-2 bg-bg-default border border-border-thin p-8 rounded-2xl relative overflow-hidden group hover:border-primary/40 transition duration-300">
              <div className="w-11 h-11 rounded-lg bg-primary-light border border-primary/25 flex items-center justify-center text-primary mb-6">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-text-primary">1. Control de Accesos Inteligente</h3>
              <p className="text-xs text-text-secondary mt-2 leading-relaxed max-w-md font-sans">
                Acceso automático mediante hardware virtualizado. Los clientes pueden realizar su check-in en tiempo real con un botón, permitiendo un monitoreo instantáneo de aforo en la central del gimnasio.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="text-[9px] font-mono font-bold uppercase bg-bg-paper border border-border-thin text-text-secondary px-2 py-1 rounded">Ingreso Torniquete</span>
                <span className="text-[9px] font-mono font-bold uppercase bg-bg-paper border border-border-thin text-text-secondary px-2 py-1 rounded">Logs Instantáneos</span>
                <span className="text-[9px] font-mono font-bold uppercase bg-primary-light text-primary px-2 py-1 rounded">Control Multi-Rol</span>
              </div>
            </div>

            {/* Bento Card 2: Planificación Avanzada */}
            <div className="bg-bg-default border border-border-thin p-8 rounded-2xl relative overflow-hidden group hover:border-primary/40 transition duration-300">
              <div className="w-11 h-11 rounded-lg bg-primary-light border border-primary/25 flex items-center justify-center text-primary mb-6">
                <Dumbbell className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-text-primary">2. Planificación Avanzada</h3>
              <p className="text-xs text-text-secondary mt-2 leading-relaxed font-sans">
                Los entrenadores administran y cargan la rutina directamente para cada socio. RPE sugerido, series, repeticiones y notas técnicas se sincronizan de inmediato.
              </p>
              <div className="mt-6">
                <span className="text-[9px] font-mono font-bold text-primary bg-primary-light px-2.5 py-1 rounded border border-primary/10 uppercase">Fichas Sincronizadas</span>
              </div>
            </div>

            {/* Bento Card 3: Reportes Financieros */}
            <div className="bg-bg-default border border-border-thin p-8 rounded-2xl relative overflow-hidden group hover:border-primary/40 transition duration-300">
              <div className="w-11 h-11 rounded-lg bg-primary-light border border-primary/25 flex items-center justify-center text-primary mb-6">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-text-primary">3. Reportes del Administrador</h3>
              <p className="text-xs text-text-secondary mt-2 leading-relaxed font-sans">
                Dashboard administrativo con estadísticas en vivo de aforo, control de ingresos totales simulados y métrica de membresías activas vs inactivas.
              </p>
              <div className="mt-6">
                <span className="text-[9px] font-mono font-bold text-text-primary bg-bg-paper border border-border-thin p-1 px-2.5 rounded">Caja en Tiempo Real</span>
              </div>
            </div>

            {/* Bento Card 4: Mapa de Calor Muscular */}
            <div className="md:col-span-2 bg-bg-default border border-border-thin p-8 rounded-2xl relative overflow-hidden group hover:border-primary/40 transition duration-300">
              <div className="w-11 h-11 rounded-lg bg-primary-light border border-primary/25 flex items-center justify-center text-primary mb-6">
                <Flame className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-text-primary">4. Mapa Biológico de Activación Facial</h3>
              <p className="text-xs text-text-secondary mt-2 leading-relaxed max-w-md font-sans">
                Los clientes pueden visualizar su volumen de series semanales interactivo mediante un Mapa de Calor Muscular avanzado, adaptándose dinámicamente según la rutina prescrita.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="text-[9px] font-mono font-bold uppercase bg-bg-paper border border-border-thin text-text-secondary px-2 py-1 rounded">Gradiente Biométrico Clase S</span>
                <span className="text-[9px] font-mono font-bold uppercase bg-primary-light text-primary px-2.5 py-1 rounded">Foco de Volumen Semanal</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Membership Plans Section */}
      <section id="planes" className="py-24 px-6 max-w-7xl mx-auto relative">
        <div className="text-center mb-16">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-primary">SISTEMA DE ASIGNACIONES</span>
          <h2 className="text-3xl sm:text-5xl font-sans font-black text-text-primary mt-2">Membresías Exclusivas</h2>
          <p className="text-sm text-text-secondary mt-2 font-sans">Visualiza y escoge el plan ideal para tu disciplina constante.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          
          {/* Plan 1: Mensual */}
          <div className="bg-bg-paper border border-border-thin p-8 rounded-2xl flex flex-col justify-between hover:border-primary/30 transition duration-300 relative shadow-sm hover:shadow-md group">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider bg-primary-light px-3 py-1 rounded-md border border-primary/10">Plan Mensual</span>
                <Calendar className="w-4 h-4 text-text-secondary" />
              </div>
              <h3 className="text-xl font-extrabold text-text-primary mt-4">MEMBRESÍA MENSUAL</h3>
              <p className="text-xs text-text-secondary mt-2 font-sans">Acceso y control por un período de 30 días renovable.</p>
              
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-3xl font-black text-text-primary font-mono">$15.000</span>
                <span className="text-xs text-text-secondary uppercase font-mono">/ mes</span>
              </div>

              <div className="border-t border-border-thin my-6" />

              <ul className="text-xs space-y-4 font-sans text-text-secondary">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Acceso Completo a zona de musculación</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Auto check-in ilimitado por celular</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Soporte básico de instructores de piso</span>
                </li>
              </ul>
            </div>

            <button
              onClick={onNavigateToLogin}
              className="mt-8 w-full py-3 bg-bg-default border border-border-thin hover:border-primary/40 text-text-primary hover:text-primary font-bold text-xs uppercase tracking-widest rounded-lg transition duration-150 cursor-pointer text-center"
            >
              Comprar Plan Mensual
            </button>
          </div>

          {/* Plan 2: Trimestral (Recomendado) */}
          <div className="bg-bg-paper border-2 border-primary p-8 rounded-2xl flex flex-col justify-between hover:shadow-md transition duration-300 relative">
            <div className="absolute top-0 right-6 -translate-y-1/2 bg-primary text-white text-[9px] font-mono font-black uppercase tracking-widest px-3 py-1 rounded">
              MEJOR RELACIÓN
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider bg-primary px-3 py-1 rounded-md">Recomendado</span>
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-xl font-extrabold text-text-primary mt-4">PLAN TRIMESTRAL</h3>
              <p className="text-xs text-text-secondary mt-2 font-sans">Suscripción por 90 días con descuento en facturación por mes.</p>
              
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-3xl font-black text-primary font-mono">$12.000</span>
                <span className="text-xs text-text-secondary uppercase font-mono">/ mes ($36k total)</span>
              </div>

              <div className="border-t border-border-thin my-6" />

              <ul className="text-xs space-y-4 font-sans text-text-primary">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Acceso Integral ilimitado sin restricciones</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Check-In instantáneo desde el celular</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Asignación de Rutina de un Coach especialista</span>
                </li>
              </ul>
            </div>

            <button
              onClick={onNavigateToLogin}
              className="mt-8 w-full py-3.5 bg-primary hover:bg-primary-hover text-white font-black text-xs uppercase tracking-widest rounded-lg transition duration-150 cursor-pointer shadow-sm text-center"
            >
              Comprar Plan Trimestral
            </button>
          </div>

          {/* Plan 3: VIP Anual */}
          <div className="bg-bg-paper border border-border-thin p-8 rounded-2xl flex flex-col justify-between hover:border-primary/30 transition duration-300 relative shadow-sm hover:shadow-md group">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider bg-primary-light px-3 py-1 rounded-md border border-primary/10">Plan Anual</span>
                <Crown className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-xl font-extrabold text-text-primary mt-4">SOCIOS ANUAL VIP</h3>
              <p className="text-xs text-text-secondary mt-2 font-sans">Facturación anual fija. Acceso irrestricto, soporte de conserjería física.</p>
              
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-3xl font-black text-text-primary font-mono">$10.000</span>
                <span className="text-xs text-text-secondary uppercase font-mono">/ mes ($120k total)</span>
              </div>

              <div className="border-t border-border-thin my-6" />

              <ul className="text-xs space-y-4 font-sans text-text-secondary">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Acceso Completo los 365 días del año</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Soporte prioritario y desbloqueo prioritario</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Diseño y actualización de fichas ilimitado</span>
                </li>
              </ul>
            </div>

            <button
              onClick={onNavigateToLogin}
              className="mt-8 w-full py-3 bg-bg-default border border-border-thin hover:border-primary/40 text-text-primary hover:text-primary font-bold text-xs uppercase tracking-widest rounded-lg transition duration-150 cursor-pointer text-center"
            >
              Comprar Plan VIP Anual
            </button>
          </div>

        </div>
      </section>

      {/* Bottom Footer Section */}
      <footer id="contacto" className="border-t border-border-thin bg-bg-paper py-12 px-6 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-primary" />
            <span className="text-xs font-mono font-bold tracking-wider text-text-secondary uppercase">
              BODY SOLID © 2026 • THE MECHANICS OF POWER
            </span>
          </div>
          <span className="text-[10px] font-mono text-text-secondary">
            Simulador Sandbox Premium • Diseñado bajo directrices Stripe/Linear.
          </span>
        </div>
      </footer>

    </div>
  );
}
