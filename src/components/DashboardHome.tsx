import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Dumbbell, 
  Clock, 
  TrendingUp, 
  Sparkles, 
  ShieldAlert, 
  CheckCircle,
  Activity,
  Award,
  BarChart3,
  Send,
  Check,
  UserX,
  AlertTriangle
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { UserSession, Member, Routine, Checkin } from '../types';

interface DashboardHomeProps {
  session: UserSession;
  setActiveTab: (tab: string) => void;
}

export default function DashboardHome({ session, setActiveTab }: DashboardHomeProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkInMessage, setCheckInMessage] = useState<string | null>(null);
  
  // Estados para Inteligencia de Negocio & Recordatorios
  const [sendingReminderId, setSendingReminderId] = useState<string | null>(null);
  const [sentReminders, setSentReminders] = useState<string[]>([]);
  const [reminderToast, setReminderToast] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      const [membersRes, routinesRes, checkinsRes] = await Promise.all([
        fetch('/api/members'),
        fetch('/api/routines'),
        fetch('/api/checkins')
      ]);

      const [membersData, routinesData, checkinsData] = await Promise.all([
        membersRes.json(),
        routinesRes.json(),
        checkinsRes.json()
      ]);

      setMembers(membersData);
      setRoutines(routinesData);
      setCheckins(checkinsData);
    } catch (err) {
      console.error('Error al cargar datos de dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleQuickCheckin = async () => {
    setCheckingIn(true);
    setCheckInMessage(null);
    try {
      const response = await fetch('/api/checkins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ clientId: session.id })
      });

      const data = await response.json();
      if (response.ok) {
        setCheckInMessage(data.message || 'Check-in exitoso');
        // Actualizar lista de check-ins inmediatamente
        fetchDashboardData();
      } else {
        setCheckInMessage(data.error || 'Error al completar check-in');
      }
    } catch (err) {
      setCheckInMessage('Error de red al completar auto check-in.');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleSendReminder = async (clientId: string) => {
    setSendingReminderId(clientId);
    setReminderToast(null);
    try {
      const response = await fetch('/api/reengagement-reminder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ clientId })
      });

      const data = await response.json();
      if (response.ok) {
        setSentReminders(prev => [...prev, clientId]);
        setReminderToast(data.message);
        setTimeout(() => setReminderToast(null), 6000);
      } else {
        setReminderToast(data.error || 'Error al enviar recordatorio de reactivación.');
      }
    } catch (err) {
      setReminderToast('Error de conexión al enviar recordatorio.');
    } finally {
      setSendingReminderId(null);
    }
  };

  // Filtrar checkins del cliente activo
  const myCheckins = checkins.filter(c => c.clientId === session.id);
  // Buscar rutina asignada a este usuario
  const myRoutine = routines.find(r => r.clientId === session.id);
  // Buscar estado de suscripción del cliente
  const currentUser = members.find(m => m.id === session.id);
  const isInactive = currentUser?.estado === 'inactivo';

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-text-primary">
        <Dumbbell className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-text-secondary font-mono text-sm">Obteniendo datos de la base de datos de Body Solid...</p>
      </div>
    );
  }

  const activeMembersCount = members.filter(m => m.estado === 'activo').length;
  const adminCount = members.filter(m => m.rol === 'admin').length;
  const trainerCount = members.filter(m => m.rol === 'trainer').length;

  return (
    <div className="space-y-6 select-none animate-fadeIn text-text-primary">
      
      {/* Dynamic Header based on Session Role */}
      <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl relative overflow-hidden shadow-xs">
        <div className="absolute top-[-50%] right-[-10%] w-[250px] h-[250px] rounded-full bg-primary opacity-5 filter blur-[60px]" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-xs font-mono text-primary uppercase tracking-wider font-bold">
                Bienvenido de vuelta • Gym Active Session
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-text-primary">
              Hola, <span className="text-primary">{session.nombre}</span>
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              {session.rol === 'admin' && 'Tienes permisos absolutos sobre la gestión de miembros, estados y base de datos.'}
              {session.rol === 'trainer' && 'Controla el progreso médico, físico y las rutinas diarias de los socios.'}
              {session.rol === 'client' && 'Revisa tu rutina personalizada y confirma tus visitas diarias con el auto check-in.'}
            </p>
          </div>

          {session.rol === 'client' && (
            <div className="flex flex-col sm:flex-row items-stretch gap-3 bg-bg-default p-3 rounded-xl border border-border-thin">
              <div className="pr-4 flex flex-col justify-center">
                <span className="text-[10px] text-text-secondary uppercase font-mono font-bold">Check-ins de este mes</span>
                <span className="text-lg font-bold text-text-primary text-right font-mono text-emerald-500">{myCheckins.length} Visitas</span>
              </div>
              {isInactive ? (
                <button
                  disabled
                  className="bg-rose-500/10 border border-rose-500/30 text-rose-500 font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-lg flex items-center justify-center gap-1.5 cursor-not-allowed"
                >
                  <Clock className="w-4 h-4 text-rose-500" />
                  <span>Acceso Denegado: Regularice su pago</span>
                </button>
              ) : (
                <button
                  onClick={handleQuickCheckin}
                  disabled={checkingIn}
                  className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 duration-200"
                >
                  <Clock className="w-4 h-4" />
                  <span>{checkingIn ? 'Registrando...' : 'Marcar Entrada'}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {checkInMessage && (
          <div className={`mt-4 p-3.5 border-l-4 text-xs font-semibold rounded-r-lg flex items-center gap-2 animate-fadeIn ${
            checkInMessage.toLowerCase().includes('denegado') || checkInMessage.toLowerCase().includes('error') || checkInMessage.toLowerCase().includes('fallido')
              ? 'bg-rose-950/40 border-rose-500 text-rose-300'
              : 'bg-emerald-950/40 border-emerald-500 text-emerald-300'
          }`}>
            {checkInMessage.toLowerCase().includes('denegado') || checkInMessage.toLowerCase().includes('error') || checkInMessage.toLowerCase().includes('fallido') ? (
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
            ) : (
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
            )}
            <span>{checkInMessage}</span>
          </div>
        )}
      </div>

      {/* Analytics Bento Grid */}
      <div className={`grid grid-cols-1 md:grid-cols-2 ${session.rol === 'admin' ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-4`}>
        {/* Card 1 */}
        <div className="bg-bg-paper border border-border-thin p-5 rounded-2xl flex items-center justify-between shadow-xs transition-colors duration-200">
          <div>
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Socios Activos</span>
            <h3 className="text-2xl font-black text-text-primary mt-1 font-mono">{activeMembersCount} / {members.length}</h3>
            <p className="text-[10px] text-emerald-500 flex items-center gap-0.5 mt-2 font-bold font-mono">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Capacidad excelente</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary/5 border border-primary/15 flex items-center justify-center text-primary">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-bg-paper border border-border-thin p-5 rounded-2xl flex items-center justify-between shadow-xs transition-colors duration-200">
          <div>
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Rutinas Asignadas</span>
            <h3 className="text-2xl font-black text-text-primary mt-1 font-mono">{routines.length} Activas</h3>
            <p className="text-[10px] text-emerald-500 mt-2 font-mono font-bold">
              Fuerza & Condición
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary/5 border border-primary/15 flex items-center justify-center text-primary">
            <Dumbbell className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-bg-paper border border-border-thin p-5 rounded-2xl flex items-center justify-between shadow-xs transition-colors duration-200">
          <div>
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Inasistencias / Inactivos</span>
            <h3 className="text-2xl font-black text-text-primary mt-1 font-mono">
              {members.filter(m => m.estado === 'inactivo').length} Socios
            </h3>
            <p className="text-[10px] text-rose-500 mt-2 flex items-center gap-1 font-mono font-bold">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
              <span>Membresías caídas</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/15 flex items-center justify-center text-rose-500">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-bg-paper border border-border-thin p-5 rounded-2xl flex items-center justify-between shadow-xs transition-colors duration-200">
          <div>
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Control de Personal</span>
            <h3 className="text-2xl font-black text-text-primary mt-1 font-mono">
              {adminCount + trainerCount} Profesionales
            </h3>
            <p className="text-[10px] text-primary mt-2 font-mono font-bold">
              100% Capacitado
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary/5 border border-primary/15 flex items-center justify-center text-primary">
            <Award className="w-6 h-6" />
          </div>
        </div>

        {/* Card 5: Caja Mensual / Ingresos (Admin Only) */}
        {session.rol === 'admin' && (
          <div className="bg-bg-paper border-2 border-primary p-5 rounded-2xl flex flex-col justify-between shadow-xs animate-fadeIn transition-colors duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider font-mono">CAJA MENSUAL</span>
              <span className="text-[8px] font-mono font-black text-white bg-primary px-2 py-0.5 rounded uppercase tracking-wider">
                Ingresos
              </span>
            </div>
            <div className="mt-2">
              <span className="text-[10px] text-text-secondary font-mono uppercase font-black block leading-none">Monto Simulado</span>
              <span className="text-2xl font-black text-text-primary font-mono tracking-tight block mt-1">
                $2,450 USD
              </span>
            </div>
            
            {/* Sparkline Neon Chart */}
            <div className="mt-3.5 h-10 w-full relative">
              <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="neonCyanGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0,30 L 0,25 Q 15,10 30,22 T 60,8 T 85,15 L 100,3 L 100,30 Z"
                  fill="url(#neonCyanGlow)"
                />
                <path
                  d="M 0,25 Q 15,10 30,22 T 60,8 T 85,15 L 100,3"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="100" cy="3" r="3" fill="var(--color-primary)" className="animate-ping" />
                <circle cx="100" cy="3" r="1.5" fill="var(--background-default)" />
              </svg>
            </div>

            <div className="flex items-center justify-between mt-3 text-[9px] text-primary font-mono font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+12.4% vs Mes Ant.</span>
              </span>
              <span className="text-text-secondary">Live</span>
            </div>
          </div>
        )}
      </div>

      {/* Role-Specific Secondary Layouts */}

      {session.rol === 'admin' && (
        <div className="space-y-6">
          
          {/* Inteligencia de Negocio y Predicción de Bajas */}
          <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl space-y-6 shadow-xs text-left animate-fadeIn">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-border-thin pb-4 gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-primary mb-1">
                  <BarChart3 className="w-5 h-5 text-primary animate-pulse" />
                  <span className="text-[10px] font-mono uppercase font-black tracking-widest text-primary">Sección Analítica de Élite</span>
                </div>
                <h2 className="text-xl font-black text-text-primary tracking-tight">Inteligencia de Negocio y Predicción de Bajas</h2>
                <p className="text-xs text-text-secondary mt-0.5">Indicadores automáticos basados en accesos por los torniquetes de Body Solid.</p>
              </div>
              
              {reminderToast && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-lg px-3 py-1.5 text-xs font-semibold animate-pulse flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>{reminderToast}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              
              {/* Widget de Alerta Temprana (Churn Rate Predictivo) */}
              <div className="space-y-3 bg-bg-default/40 p-4 rounded-xl border border-border-thin">
                <div className="flex items-center justify-between col-span-full">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="text-xs font-bold font-mono tracking-wide text-text-primary uppercase">Churn Rate Predictivo (Riesgo de Abandono)</span>
                  </div>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500 font-bold hidden sm:inline-block">
                    Último check-in &gt; 10 días
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[340px]">
                    <thead>
                      <tr className="border-b border-border-thin text-[10px] font-mono uppercase text-text-secondary">
                        <th className="py-2.5 font-bold">Socio</th>
                        <th className="py-2.5 font-bold">Faltas</th>
                        <th className="py-2.5 font-bold">Nivel Riesgo</th>
                        <th className="py-2.5 font-bold text-right">Acción Rápida</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-thin/60">
                      {members
                        .filter(m => m.rol === 'client' && m.estado === 'activo')
                        .map(m => {
                          const clientCheckins = checkins.filter(c => c.clientId === m.id);
                          // reference date 2026-05-29T04:36:21Z
                          const refTime = new Date('2026-05-29T04:36:21Z').getTime();
                          let diffDays = 30; // default for no check-in
                          
                          if (clientCheckins.length > 0) {
                            const latestCheckin = clientCheckins.reduce((prev, curr) => {
                              return new Date(curr.fecha).getTime() > new Date(prev.fecha).getTime() ? curr : prev;
                            });
                            const lastTime = new Date(latestCheckin.fecha).getTime();
                            diffDays = Math.max(0, Math.floor((refTime - lastTime) / (1000 * 60 * 60 * 24)));
                          }

                          let nivelRiesgo: 'Bajo' | 'Medio' | 'Crítico' = 'Bajo';
                          if (diffDays > 15) {
                            nivelRiesgo = 'Crítico';
                          } else if (diffDays > 10) {
                            nivelRiesgo = 'Medio';
                          }

                          return { ...m, diasInasistencia: diffDays, nivelRiesgo };
                        })
                        .filter(m => m.diasInasistencia > 10)
                        .sort((a, b) => b.diasInasistencia - a.diasInasistencia)
                        .map(m => {
                          const isSent = sentReminders.includes(m.id);
                          return (
                            <tr key={m.id} className="hover:bg-bg-paper/40 transition-colors">
                              <td className="py-3 font-semibold text-text-primary">
                                <div>{m.nombre}</div>
                                <div className="text-[10px] text-text-secondary font-mono">{m.email}</div>
                              </td>
                              <td className="py-3 font-mono font-bold text-text-primary px-2">
                                {m.diasInasistencia} días
                              </td>
                              <td className="py-3">
                                <span className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-0.5 rounded-lg border ${
                                  m.nivelRiesgo === 'Crítico'
                                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                                    : 'bg-amber-500/10 border-amber-500/20 text-amber-500'
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${m.nivelRiesgo === 'Crítico' ? 'bg-rose-500 animate-ping' : 'bg-amber-500'}`} />
                                  <span>{m.nivelRiesgo}</span>
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  onClick={() => handleSendReminder(m.id)}
                                  disabled={sendingReminderId === m.id || isSent}
                                  className={`font-mono text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg border flex items-center gap-1 ml-auto justify-center duration-150 transition-all cursor-pointer ${
                                    isSent 
                                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 cursor-not-allowed'
                                      : 'bg-primary hover:bg-primary/95 text-white border-transparent'
                                  }`}
                                >
                                  {isSent ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-500" />
                                      <span>Enviado</span>
                                    </>
                                  ) : (
                                    <>
                                      <Send className="w-3 h-3" />
                                      <span>{sendingReminderId === m.id ? 'Espere...' : 'Enviar Recordatorio'}</span>
                                    </>
                                  )}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Gráfico de Asistencia Predictiva */}
              <div className="space-y-3 bg-bg-default/40 p-4 rounded-xl border border-border-thin flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      <span className="text-xs font-bold font-mono tracking-wide text-text-primary uppercase">Asistencia Real vs Proyección de Horas Pico</span>
                    </div>
                    <span className="text-[10px] font-mono text-text-secondary">Próximos 7 días</span>
                  </div>
                  <p className="text-[11px] text-text-secondary mt-1 leading-relaxed">
                    Compara la afluencia de hoy con curvas de saturación históricas para optimizar personal administrativo de torniquetes.
                  </p>
                </div>

                {/* Graph container */}
                <div className="h-44 w-full pr-2 mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={[
                        { dia: 'Lun', Real: 85, Proyectado: 90, pico: '19:00' },
                        { dia: 'Mar', Real: 72, Proyectado: 83, pico: '18:30' },
                        { dia: 'Mié', Real: 92, Proyectado: 88, pico: '19:00' },
                        { dia: 'Jue', Real: 64, Proyectado: 75, pico: '19:30' },
                        { dia: 'Vie', Real: 80, Proyectado: 85, pico: '18:00' },
                        { dia: 'Sáb', Real: 45, Proyectado: 50, pico: '10:30' },
                        { dia: 'Dom', Real: 12, Proyectado: 18, pico: '11:00' }
                      ]}
                      margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-thin)" opacity={0.3} />
                      <XAxis 
                        dataKey="dia" 
                        tick={{ fill: 'var(--color-text-secondary)', fontSize: 10, fontFamily: 'monospace' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis 
                        tick={{ fill: 'var(--color-text-secondary)', fontSize: 10, fontFamily: 'monospace' }} 
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'var(--color-bg-paper)',
                          borderColor: 'var(--color-border-thin)',
                          fontSize: '11px',
                          borderRadius: '8px',
                          color: 'var(--color-text-primary)'
                        }}
                        labelStyle={{ fontWeight: 'black', color: 'var(--color-primary)' }}
                      />
                      <Legend 
                        iconType="circle"
                        iconSize={6}
                        wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', paddingTop: '5px' }}
                      />
                      <Line 
                        name="Asistencia Real" 
                        type="monotone" 
                        dataKey="Real" 
                        stroke="var(--color-text-primary)" 
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        activeDot={{ r: 5 }}
                      />
                      <Line 
                        name="Proyección (Pico)" 
                        type="monotone" 
                        dataKey="Proyectado" 
                        stroke="var(--color-primary)" 
                        strokeWidth={2}
                        strokeDasharray="4 4"
                        dot={{ r: 3 }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border-thin/40 text-[10px] font-mono text-text-secondary">
                  <div>
                    <span className="block font-bold text-text-primary uppercase text-[9px]">Picos Lun & Mié</span>
                    <span className="block text-[9px] mt-0.5 leading-tight">Saturación prevista: 19:00 hrs. Reforzar recepción.</span>
                  </div>
                  <div>
                    <span className="block font-bold text-text-primary uppercase text-[9px]">Sugerencia Personal</span>
                    <span className="block text-[9px] mt-0.5 leading-tight">2 entrenadores en sala fitness de 18:00 a 21:00 hrs.</span>
                  </div>
                </div>

              </div>

            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Shortcuts for Admin */}
          <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl lg:col-span-2 space-y-4 shadow-xs text-text-primary transition-colors duration-200 text-left">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-text-primary border-b border-border-thin pb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              <span>Accesos Rápidos Administrativos</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setActiveTab('miembros')}
                className="p-4 bg-bg-default border border-border-thin hover:border-primary/40 hover:bg-bg-paper text-left rounded-xl transition duration-200 group relative cursor-pointer"
              >
                <h3 className="text-sm font-bold text-text-primary group-hover:text-primary">Registrar Nuevo Miembro</h3>
                <p className="text-xs text-text-secondary mt-1">Abre inmediatamente el formulario de alta técnica y asigna roles personalizados.</p>
              </button>

              <button
                onClick={() => setActiveTab('historial-accesos')}
                className="p-4 bg-bg-default border border-border-thin hover:border-primary/40 hover:bg-bg-paper text-left rounded-xl transition duration-200 group relative cursor-pointer"
              >
                <h3 className="text-sm font-bold text-text-primary group-hover:text-primary">Ver Bitácora de Puerta</h3>
                <p className="text-xs text-text-secondary mt-1">Inspecciona el listado completo de ingresos validados por torniquetes Body Solid.</p>
              </button>
            </div>
            
            <div className="p-4 bg-bg-default border border-border-thin rounded-xl">
              <h3 className="text-xs font-bold text-text-primary font-mono uppercase mb-2">Resumen de Cuentas Sandbox:</h3>
              <ul className="text-xs text-text-secondary space-y-1.5 font-mono">
                <li>• <strong className="text-text-primary">Admin (Usted):</strong> carlos_admin | Permisos CRUD, estados, roles Gym.</li>
                <li>• <strong className="text-text-primary">Entrenador Esteban:</strong> esteban_trainer | Modifica fichas rutina, asigna de peso.</li>
                <li>• <strong className="text-text-primary">Cliente Marcos:</strong> marcos_client | Ejecuta auto check-ins, ve rutina pecho/tríceps.</li>
              </ul>
            </div>
          </div>

          {/* Activity feed */}
          <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl space-y-4 shadow-xs text-text-primary transition-colors duration-200 text-left">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-text-primary border-b border-border-thin pb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              <span>Últimos Ingresos</span>
            </h2>
            <div className="flow-root">
              {checkins.length === 0 ? (
                <p className="text-xs text-text-secondary font-mono">Ningún check-in de socio registrado hoy.</p>
              ) : (
                <ul className="-mb-8">
                  {checkins.slice(0, 5).map((log, logIdx) => {
                    const clientObj = members.find(m => m.id === log.clientId);
                    return (
                      <li key={log.id}>
                        <div className="relative pb-8">
                          {logIdx !== checkins.slice(0, 5).length - 1 ? (
                            <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-border-thin" aria-hidden="true" />
                          ) : null}
                          <div className="relative flex space-x-3">
                            <div>
                              <span className="h-8 w-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                                <Clock className="h-4 w-4 text-emerald-500" />
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-text-primary">
                                {clientObj ? clientObj.nombre : 'Socio Body Solid'}
                              </p>
                              <p className="text-[10px] text-text-secondary font-mono mt-0.5">
                                {new Date(log.fecha).toLocaleString('es-AR')} • Tipo: {log.tipo}
                              </p>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
      )}

      {session.rol === 'trainer' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl lg:col-span-2 space-y-4 shadow-xs text-text-primary transition-colors duration-200 text-left">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-text-primary border-b border-border-thin pb-3 flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-primary" />
              <span>Panel Operativo del Entrenador</span>
            </h2>
            <p className="text-xs text-text-secondary">
              Usted tiene asignada la supervisión de <strong className="text-text-primary">{members.filter(m => m.rol === 'client').length} socios activos</strong> en el gimnasio. Use las pestañas para crear rutinas personalizadas que los socios verán al instante en sus teléfonos.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              <button
                onClick={() => setActiveTab('trainer-rutinas')}
                className="p-5 bg-bg-default border border-border-thin hover:border-primary/40 hover:bg-bg-paper text-left rounded-xl transition duration-200 group relative cursor-pointer text-left"
              >
                <div className="text-text-primary font-bold text-sm group-hover:text-primary">Crear / Asignar Ficha Rutina</div>
                <p className="text-xs text-text-secondary mt-1">Escriba peso, series y ejercicios para un socio específico.</p>
              </button>
              
              <button
                onClick={() => setActiveTab('historial-accesos')}
                className="p-5 bg-bg-default border border-border-thin hover:border-primary/40 hover:bg-bg-paper text-left rounded-xl transition duration-200 group relative cursor-pointer text-left"
              >
                <div className="text-text-primary font-bold text-sm group-hover:text-primary">Controlar Flujo de Entrada</div>
                <p className="text-xs text-text-secondary mt-1">Vea quiénes asistieron hoy para planificar entrenamientos.</p>
              </button>
            </div>
          </div>

          <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl space-y-4 shadow-xs text-text-primary transition-colors duration-200 text-left">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-text-primary border-b border-border-thin pb-3">
              Socios Asignados
            </h2>
            <div className="space-y-3">
              {members.filter(m => m.rol === 'client').map(client => {
                const routine = routines.find(r => r.clientId === client.id);
                return (
                  <div key={client.id} className="p-3 bg-bg-default border border-border-thin rounded-xl flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-text-primary">{client.nombre}</div>
                      <div className="text-[10px] text-text-secondary font-mono mt-0.5">
                        {routine ? 'Con Rutina:' : 'Sin entrenamiento:'} <span className="text-primary font-bold">{routine ? routine.titulo : 'Falta asignar'}</span>
                      </div>
                    </div>
                    <span className={`w-2.5 h-2.5 rounded-full ${client.estado === 'activo' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {session.rol === 'client' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Active Routine Highlight for client */}
          <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl lg:col-span-2 space-y-4 shadow-xs text-text-primary transition-colors duration-200 text-left">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-text-primary border-b border-border-thin pb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-primary" />
                <span>Mi Rutina Activa</span>
              </span>
              <span className="text-[10px] text-text-secondary">Generado por Esteban Trainer</span>
            </h2>

            {myRoutine ? (
              <div className="space-y-4">
                <div className="p-4 bg-bg-default border border-border-thin rounded-xl">
                  <h3 className="text-sm font-extrabold text-primary">{myRoutine.titulo}</h3>
                  <p className="text-xs text-text-secondary mt-1">Instructor a cargo: {myRoutine.instructor} • Modificado hace poco</p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary font-mono">Ejercicios Programados</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {myRoutine.ejercicios.map((ej, index) => (
                      <div key={index} className="p-3.5 bg-bg-default border border-border-thin rounded-xl relative overflow-hidden group">
                        <div className="text-xs font-extrabold text-text-primary">{ej.nombre}</div>
                        <div className="text-[11px] text-primary font-mono mt-1 font-bold">
                          {ej.series} Series x {ej.repeticiones}
                        </div>
                        <div className="text-[11px] text-text-secondary mt-2 bg-bg-paper p-2 rounded border border-border-thin font-mono">
                          {ej.notas}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('client-rutinas')}
                  className="p-2.5 w-full bg-bg-default border border-border-thin hover:border-primary/40 text-xs font-bold text-center text-text-primary rounded-lg block hover:bg-bg-paper transition cursor-pointer"
                >
                  Ver Ficha de Rutina Completa
                </button>
              </div>
            ) : (
              <div className="p-8 text-center bg-bg-default border border-dashed border-border-thin rounded-xl">
                <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto mb-3 animate-pulse" />
                <h3 className="text-sm font-bold text-text-primary">No tienes una rutina cargada todavía</h3>
                <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
                  Tu plan está siendo diseñado en este momento por tu entrenador asignado Esteban. Por favor, consulta en recepción.
                </p>
              </div>
            )}
          </div>

          {/* Quick Check-in Stats */}
          <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl space-y-4 shadow-xs text-text-primary transition-colors duration-200 text-left">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-text-primary border-b border-border-thin pb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <span>Bitácora de Asistencias</span>
            </h2>
            
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {myCheckins.length === 0 ? (
                <div className="text-xs text-text-secondary font-mono py-4 text-center">
                  Ninguna visita registrada este mes. Usa el botón superior para realizar tu Check-In.
                </div>
              ) : (
                myCheckins.map(log => (
                  <div key={log.id} className="p-3 bg-bg-default border border-border-thin rounded-xl flex justify-between items-center">
                    <div>
                      <span className="text-xs text-text-primary font-bold block">Visita de Gimnasio</span>
                      <span className="text-[10px] text-text-secondary font-mono">{new Date(log.fecha).toLocaleString('es-AR')}</span>
                    </div>
                    <span className="text-[10px] text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-mono font-bold">
                      Autorizado
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
}
