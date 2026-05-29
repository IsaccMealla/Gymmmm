import React, { useEffect, useState } from 'react';
import { 
  Dumbbell, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Activity, 
  ListTodo,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { UserSession, Routine, Checkin } from '../types';
import EvolutionDashboard from './EvolutionDashboard';

interface ClientPanelProps {
  session: UserSession;
  appActiveTab?: string;
}

export default function ClientPanel({ session, appActiveTab }: ClientPanelProps) {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkInMsg, setCheckInMsg] = useState<string | null>(null);
  const [dbClientStatus, setDbClientStatus] = useState<'activo' | 'inactivo'>('activo');
  const [planAsignado, setPlanAsignado] = useState<string>('mensual');
  const [vencimientoMembresia, setVencimientoMembresia] = useState<string>('');
  const [activeTab, setActiveTab] = useState('dia_1');
  const [activeSubTab, setActiveSubTab] = useState<'rutina' | 'evolucion'>('rutina');

  // Synchronize navigation with Sidebar selection
  useEffect(() => {
    if (appActiveTab === 'mi-progreso') {
      setActiveSubTab('evolucion');
    } else {
      setActiveSubTab('rutina');
    }
  }, [appActiveTab]);


  const DAYS = [
    { id: 'dia_1', label: 'Día 1: Empuje', desc: 'Pecho, Hombros & Tríceps' },
    { id: 'dia_2', label: 'Día 2: Tracción', desc: 'Espalda & Bíceps' },
    { id: 'dia_3', label: 'Día 3: Pierna', desc: 'Cuádriceps, Isquiotibiales & Glúteos' },
    { id: 'dia_4', label: 'Día 4: Cardio / Funcional', desc: 'HIIT, Resistencia y Agilidad' },
    { id: 'dia_5', label: 'Día 5: Core / Opcional', desc: 'Abdomen, Lumbares y Estabilidad' },
  ];

  const fetchClientInfo = async () => {
    try {
      const [rRes, cRes, mRes] = await Promise.all([
        fetch('/api/routines'),
        fetch('/api/checkins'),
        fetch('/api/members')
      ]);

      const [rData, cData, mData] = await Promise.all([
        rRes.json(),
        cRes.json(),
        mRes.json()
      ]);

      setRoutines(rData);
      setCheckins(cData);
      
      const currentDbUser = mData.find((m: any) => m.id === session.id);
      if (currentDbUser) {
        setDbClientStatus(currentDbUser.estado);
        setPlanAsignado(currentDbUser.planAsignado || 'mensual');
        setVencimientoMembresia(currentDbUser.vencimientoMembresia || '');
      }
    } catch (err) {
      console.error('Error fetching client panel Info:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientInfo();
  }, []);

  const handleSelfCheckin = async () => {
    setCheckingIn(true);
    setCheckInMsg(null);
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
        setCheckInMsg(data.message || 'Check-in autorizado.');
        fetchClientInfo();
      } else {
        setCheckInMsg(data.error || 'Control de acceso fallido.');
      }
    } catch (err) {
      setCheckInMsg('Error de conexión con el torniquete automatizado.');
    } finally {
      setCheckingIn(false);
    }
  };

  if (loading) {
    return (
      <div className="p-16 text-center text-gray-500 font-mono text-xs">Cargando tu ficha personal Body Solid...</div>
    );
  }

  const myRoutine = routines.find(r => r.clientId === session.id);
  const myCheckins = checkins.filter(c => c.clientId === session.id);

  const isExpired = vencimientoMembresia 
    ? new Date(vencimientoMembresia).getTime() < Date.now() - 24 * 60 * 60 * 1000
    : false;

  const isBlocked = dbClientStatus === 'inactivo' || isExpired;

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      
      {/* Header card with quick stats */}
      <div className="bg-[#08080C] border border-[#00D4FF]/15 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
        <div>
          {isBlocked ? (
            <div className="flex items-center gap-1.5 text-rose-500 mb-1">
              <AlertCircle className="w-4.5 h-4.5 animate-pulse" />
              <span className="text-xs font-mono uppercase font-black tracking-wider">
                {isExpired ? 'Acceso Denegado: Regularice su pago (Membresía Vencida)' : 'Acceso Denegado: Regularice su pago'}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-emerald-400 mb-1">
              <ShieldCheck className="w-4.5 h-4.5 text-[#00D4FF]" />
              <span className="text-xs font-mono uppercase font-black tracking-wider">
                Membresía Activa • Plan {planAsignado.toUpperCase()}
              </span>
            </div>
          )}
          <h1 className="text-2xl font-black text-white">Mi Perfil y Entrenamientos</h1>
          <p className="text-xs text-gray-400 mt-1">
            {vencimientoMembresia 
              ? `Vencimiento programado: ${new Date(vencimientoMembresia).toLocaleDateString('es-AR')} (${Math.max(0, Math.ceil((new Date(vencimientoMembresia).getTime() - Date.now()) / (1000*60*60*24)))} días restantes)` 
              : 'Estatus técnico: Administrado centralmente'}
          </p>
        </div>

        {/* Quick checkin button or Disabled Subscription Error */}
        {isBlocked ? (
          <div className="relative group">
            <button
              disabled
              className="bg-rose-950/25 text-rose-400 border border-rose-500/35 font-extrabold text-xs uppercase tracking-widest py-3 px-6 rounded-xl flex items-center justify-center gap-2 cursor-not-allowed duration-200"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Acceso Denegado: Regularice su pago</span>
            </button>
            <span className="absolute bottom-[-34px] right-2 text-[9px] text-rose-400 font-mono font-bold uppercase tracking-wider bg-[#08080C] p-1.5 rounded border border-rose-500/25 block shadow-xl">
              Diríjase a la recepción de Body Solid
            </span>
          </div>
        ) : (
          <button
            onClick={handleSelfCheckin}
            disabled={checkingIn}
            className="bg-[#00D4FF] hover:bg-[#33e0ff] text-black font-extrabold text-xs uppercase tracking-widest py-3 px-6 rounded-xl flex items-center justify-center gap-2 cursor-pointer duration-200 disabled:opacity-50 shadow-[0_0_15px_rgba(0,212,255,0.2)] hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition"
          >
            <Clock className="w-4 h-4" />
            <span>{checkingIn ? 'Validando...' : 'Marcar Ingreso'}</span>
          </button>
        )}
      </div>

      {checkInMsg && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-xl flex items-center gap-2 animate-fadeIn">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{checkInMsg}</span>
        </div>
      )}

      {/* Sub-tab Navigation: Mi Ficha y Rutina vs Mi Evolución */}
      <div className="flex border-b border-[#222226] p-0.5 gap-2">
        <button
          onClick={() => setActiveSubTab('rutina')}
          className={`py-2 px-4 font-mono text-xs font-black uppercase rounded-lg cursor-pointer duration-150 flex items-center gap-2 ${
            activeSubTab === 'rutina'
              ? 'bg-[#00D4FF]/10 text-[#00D4FF] border-b-2 border-[#00D4FF]'
              : 'text-gray-400 hover:text-white hover:bg-[#101014]'
          }`}
        >
          <Dumbbell className="w-4.5 h-4.5" />
          <span>Ficha de Rutinas</span>
        </button>
        <button
          onClick={() => setActiveSubTab('evolucion')}
          className={`py-2 px-4 font-mono text-xs font-black uppercase rounded-lg cursor-pointer duration-150 flex items-center gap-2 ${
            activeSubTab === 'evolucion'
              ? 'bg-[#00D4FF]/10 text-[#00D4FF] border-b-2 border-[#00D4FF]'
              : 'text-gray-400 hover:text-white hover:bg-[#101014]'
          }`}
        >
          <Activity className="w-4.5 h-4.5" />
          <span>Mi Evolución Body Solid</span>
        </button>
      </div>

      {activeSubTab === 'evolucion' ? (
        <div className="animate-fadeIn">
          <EvolutionDashboard 
            session={session} 
            myRoutine={myRoutine} 
            checkinsCount={myCheckins.length} 
          />
        </div>
      ) : (
        /* Routine Detail and Checkin Feed */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left 2 cols: Personalized exercises list */}
          <div className="bg-[#08080C] border border-[#00D4FF]/15 p-6 rounded-2xl lg:col-span-2 space-y-5 shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white font-mono border-b border-[#222226] pb-3 flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-[#00D4FF]" />
              <span>Ficha de Rutina Personal</span>
            </h2>

            {myRoutine ? (
              <div className="space-y-5">
                {/* Routine header card */}
                <div className="p-4 bg-[#101014] border border-[#00D4FF]/10 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#00D4FF] font-mono">{myRoutine.titulo}</h3>
                    <span className="text-[10px] text-gray-400 mt-0.5 block">Instructor asignado: {myRoutine.instructor}</span>
                  </div>
                  <div className="text-[10px] font-mono text-gray-400 flex items-center gap-1.5 bg-[#08080C] p-2 rounded border border-[#00D4FF]/10">
                    <Calendar className="w-3.5 h-3.5 text-gray-500" />
                    <span>Modificado: {myRoutine.fechaModificado}</span>
                  </div>
                </div>

                {/* Day Tabs Selectors */}
                <div className="space-y-2">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 font-mono text-left">Días de tu Plan</span>
                  <div className="grid grid-cols-2 shadow-[0_4px_30px_rgba(0,0,0,0.5)] md:grid-cols-5 gap-1.5 p-1 bg-[#101014] rounded-xl border border-[#00D4FF]/10">
                    {DAYS.map(day => {
                      const isActive = activeTab === day.id;
                      const count = myRoutine.ejercicios.filter(ex => (ex.diaSemana || 'dia_1') === day.id).length;
                      return (
                        <button
                          key={day.id}
                          type="button"
                          onClick={() => setActiveTab(day.id)}
                          className={`py-2 px-1 text-[9px] sm:text-[10px] font-bold font-mono uppercase rounded-lg transition duration-200 cursor-pointer text-center flex flex-col items-center justify-center ${
                            isActive
                              ? 'bg-[#00D4FF] text-black shadow-[0_0_10px_rgba(0,212,255,0.25)] font-black'
                              : 'text-gray-400 hover:text-white hover:bg-[#18181F]'
                          }`}
                        >
                          <span className="truncate max-w-full">{day.label.split(':')[0]}</span>
                          <span className={`text-[8px] px-1 py-0.2 rounded font-mono ${isActive ? 'bg-black/10 text-black' : 'bg-[#08080C] text-gray-500'}`}>
                            {count} ej.
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Day Sub-header description */}
                  {(() => {
                    const selectedDay = DAYS.find(d => d.id === activeTab);
                    return selectedDay ? (
                      <div className="mt-1 px-3 py-1.5 bg-[#00D4FF]/5 rounded-lg border border-[#00D4FF]/10 text-left text-[10px] flex items-center justify-between text-[#00D4FF] font-mono font-bold uppercase tracking-wider animate-fadeIn">
                        <span>🎯 Enfoque muscular: {selectedDay.desc}</span>
                        <span className="hidden sm:inline">{selectedDay.label}</span>
                      </div>
                    ) : null;
                  })()}
                </div>

                {/* Grid of exercises */}
                <div className="space-y-3">
                  <span className="block text-xs font-bold uppercase tracking-wider text-gray-300 font-mono text-left">Tabla de Cargas</span>
                  
                  {(() => {
                    const filteredExercises = myRoutine.ejercicios.filter(ej => (ej.diaSemana || 'dia_1') === activeTab);
                    if (filteredExercises.length === 0) {
                      return (
                        <div className="p-8 text-center bg-[#101014]/60 border border-dashed border-[#00D4FF]/10 rounded-xl text-gray-400">
                          <Dumbbell className="w-8 h-8 mx-auto text-gray-600 mb-1.5" />
                          <h4 className="text-xs font-mono font-bold uppercase text-gray-300">Día de Descanso o Recuperación Activa</h4>
                          <p className="text-[10px] font-mono text-gray-500 max-w-sm mx-auto mt-1">
                            Aprovecha esta jornada para realizar movilidad articular, estiramientos o cardio suave (LISS) para maximizar la síntesis de proteínas.
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {filteredExercises.map((ej, idx) => (
                          <div key={idx} className="p-4 bg-[#101014] border border-[#00D4FF]/10 hover:border-[#00D4FF]/30 rounded-xl transition duration-200 flex flex-col justify-between gap-2.5 shadow-[0_2px_15px_rgba(0,0,0,0.2)]">
                            <div>
                              <div className="flex items-start justify-between gap-1.5">
                                <div>
                                  <span className="text-xs font-bold text-white block text-left">{ej.nombre}</span>
                                  {ej.grupoMuscular && (
                                    <span className="text-[9px] font-mono uppercase bg-[#00D4FF]/10 text-[#00D4FF] px-1 py-0.2 rounded font-black mt-0.5 inline-block">
                                      {ej.grupoMuscular}
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] bg-[#00D4FF] text-black px-2 py-0.5 rounded font-mono font-black shrink-0 whitespace-nowrap">
                                  {ej.series} x {ej.repeticiones}
                                </span>
                              </div>

                              {/* Load indicators RPE and suggested weights */}
                              {(ej.rpeIntensidad || ej.pesoSugerido) && (
                                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                  {ej.rpeIntensidad && (
                                    <span className="text-[9px] font-mono font-bold bg-[#14141E] border border-[#00D4FF]/15 text-gray-300 px-2 py-0.5 rounded flex items-center gap-1">
                                      ⚡ {ej.rpeIntensidad}
                                    </span>
                                  )}
                                  {ej.pesoSugerido && (
                                    <span className="text-[9px] font-mono font-bold bg-[#14141E] border border-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded flex items-center gap-1">
                                      🏋️ Carga: {ej.pesoSugerido}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                            
                            {ej.notas && (
                              <div className="text-[10px] bg-[#08080C] border border-[#00D4FF]/5 p-2 rounded text-gray-400 font-mono text-left">
                                💡 {ej.notas}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })()}

                </div>
              </div>
            ) : (
              <div className="p-16 text-center bg-[#18181C] border border-dashed border-[#2C2C35] rounded-xl space-y-3">
                <Dumbbell className="w-12 h-12 text-[#00D4FF]/20 mx-auto animate-pulse" />
                <h3 className="text-sm font-bold text-white">¡No tienes entrenamientos cargados!</h3>
                <p className="text-xs text-gray-400 max-w-sm mx-auto font-mono">
                  Pide en recepción que un Entrenador te asigne ejercicios. Puedes usar el botón "Marcar Ingreso" para validar tus visitas igualmente.
                </p>
              </div>
            )}
          </div>

          {/* Right col: Visitas history */}
          <div className="bg-[#08080C] border border-[#00D4FF]/15 p-6 rounded-2xl space-y-4 shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white font-mono border-b border-[#222226] pb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Mis Check-Ins</span>
            </h2>

            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {myCheckins.length === 0 ? (
                <p className="text-xs text-gray-500 font-mono py-6 text-center">Registra tu primer acceso haciendo clic en "Marcar Ingreso".</p>
              ) : (
                myCheckins.map(log => (
                  <div key={log.id} className="p-3 bg-[#18181C] border border-[#222226] rounded-xl flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-gray-300 block">Ingreso Torniquete</span>
                      <span className="text-[10px] text-gray-500 font-mono">{new Date(log.fecha).toLocaleString('es-AR')}</span>
                    </div>
                    <span className="text-[9px] font-mono font-bold uppercase text-emerald-400 bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-500/10">
                      Aceptado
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
