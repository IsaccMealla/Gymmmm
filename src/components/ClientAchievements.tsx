import React, { useEffect, useState } from 'react';
import { 
  Award, 
  Flame, 
  Clock, 
  Lock, 
  Unlock, 
  Dumbbell, 
  Sparkles, 
  Activity, 
  TrendingUp, 
  Zap, 
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { UserSession, Routine, Checkin } from '../types';

interface ClientAchievementsProps {
  session: UserSession;
}

interface PerformanceBadge {
  id: string;
  titulo: string;
  descripcion: string;
  requisito: string;
  desbloqueado: boolean;
  tipoIcono: 'asistencia' | 'madrugador' | 'fuerza';
  progresoActual: string;
}

export default function ClientAchievements({ session }: ClientAchievementsProps) {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAchievementsData = async () => {
    try {
      const [rRes, cRes] = await Promise.all([
        fetch('/api/routines'),
        fetch('/api/checkins')
      ]);

      const [rData, cData] = await Promise.all([
        rRes.json(),
        cRes.json()
      ]);

      setRoutines(rData);
      setCheckins(cData);
    } catch (err) {
      console.error('Error al cargar metas de gamificación:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievementsData();
  }, [session.id]);

  if (loading) {
    return (
      <div className="bg-bg-paper border border-border-thin rounded-2xl p-12 text-center text-xs font-mono text-text-secondary flex flex-col items-center justify-center gap-3">
        <Activity className="w-8 h-8 text-primary animate-spin" />
        <span>Sincronizando tus marcas y logros en Body Solid...</span>
      </div>
    );
  }

  // Filter actual student logs
  const myCheckins = checkins.filter(c => c.clientId === session.id);
  const myRoutine = routines.find(r => r.clientId === session.id);

  // LOGIC ACCORDING TO USER REQUIREMENTS:
  
  // 1. Asistencia Perfecta: Unlocked if client has >= 4 check-ins in the log
  const hasAsistenciaPerfecta = myCheckins.length >= 4;

  // 2. Hulk Matutino: Unlocked if checks-in before 07:00 AM
  const hasHulkMatutino = myCheckins.some(c => {
    try {
      const timeStr = new Date(c.fecha).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
      const [hours, minutes] = timeStr.split(':').map(Number);
      return hours < 7;
    } catch (e) {
      return false;
    }
  });

  // 3. Rey de la Banca: Unlocked if active routine has "banca" and weight >= 80kg
  const hasReyDeLaBanca = myRoutine?.ejercicios.some(ej => {
    const isBanca = ej.nombre.toLowerCase().includes('banca') || ej.nombre.toLowerCase().includes('bench press');
    
    // Parse weight from suggested weight (e.g. "80", "80kg", "90 kg", or ej.pesoSugerido/notas)
    const weightValStr = ej.pesoSugerido || ej.notas || '';
    const numMatch = weightValStr.match(/\d+/);
    const weightNum = numMatch ? parseInt(numMatch[0]) : 0;
    
    // Check also if there are workout history entries with >= 80kg or routine values
    return isBanca && weightNum >= 80;
  }) || false;

  // Level of client calculated on monthly checkins count
  // 2 checkins/month = Level 1, 4 = Level 2, 8 = Level 3, 12 = Level 4 (as specified in prompt: "Nivel 4 - Socio Avanzado" when has around 12-15 checkins)
  const totalVisits = myCheckins.length;
  let companionLevel = 1;
  let levelTitle = "Socio Principiante";
  
  if (totalVisits >= 12) {
    companionLevel = 4;
    levelTitle = "Socio Avanzado";
  } else if (totalVisits >= 8) {
    companionLevel = 3;
    levelTitle = "Socio Intermedio";
  } else if (totalVisits >= 4) {
    companionLevel = 2;
    levelTitle = "Socio Regular";
  }

  // Total level progress percentage
  const nextLevelVisitsTarget = companionLevel === 4 ? 20 : companionLevel * 4;
  const currentLevelBase = (companionLevel - 1) * 4;
  const progressRatio = Math.min(100, Math.round(((totalVisits - currentLevelBase) / (nextLevelVisitsTarget - currentLevelBase)) * 100));

  const badgesList: PerformanceBadge[] = [
    {
      id: 'badge-asistencia',
      titulo: 'Asistencia Perfecta',
      descripcion: 'Entrenamiento consistente sin faltar a la disciplina semanal.',
      requisito: 'Registrar un mínimo de 4 check-ins históricos en la bitácora de portería.',
      desbloqueado: hasAsistenciaPerfecta,
      tipoIcono: 'asistencia',
      progresoActual: `${totalVisits} / 4 visitas`
    },
    {
      id: 'badge-madrugador',
      titulo: 'Hulk Matutino',
      descripcion: 'Vencer a las sábanas para entrenar antes de que despierte la ciudad.',
      requisito: 'Hacer check-in en los torniquetes biométricos antes de las 07:00 AM.',
      desbloqueado: hasHulkMatutino,
      tipoIcono: 'madrugador',
      progresoActual: hasHulkMatutino ? "¡Logrado!" : "Pendiente de visita < 07:00 AM"
    },
    {
      id: 'badge-fuerza',
      titulo: 'Rey de la Banca',
      descripcion: 'Presionar metal pesado. Nivel de testosterona y fuerza verificado.',
      requisito: 'Que tu entrenador Esteban te asigne 80kg o más en Press de Banca en tu rutina activa.',
      desbloqueado: hasReyDeLaBanca,
      tipoIcono: 'fuerza',
      progresoActual: hasReyDeLaBanca ? "80kg+ Asignados" : "Rutina actual tiene menos de 80kg"
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn font-sans select-none text-left">
      
      {/* Upper header */}
      <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-xs relative">
        <div className="absolute top-0 left-0 w-1.5 h-full bg-primary rounded-l-2xl" />
        <div>
          <div className="flex items-center gap-1.5 text-primary mb-1">
            <Zap className="w-5 h-5 text-primary animate-pulse" />
            <span className="text-xs font-mono uppercase font-black tracking-wider">Programa de Clientes de Élite</span>
          </div>
          <h1 className="text-2xl font-black text-text-primary tracking-tight">Mis Logros y Desafíos</h1>
          <p className="text-xs text-text-secondary mt-1">
            Gana insignias oficiales de reputación superando tus metas de asistencia y cargas físicas prescritas.
          </p>
        </div>
        <div className="text-right flex flex-col gap-1 md:items-end justify-center">
          <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-text-secondary">Estado de Desafíos</span>
          <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>{badgesList.filter(b => b.desbloqueado).length} de 3 Desbloqueados</span>
          </span>
        </div>
      </div>

      {/* Level bar card */}
      <div className="bg-bg-paper border border-border-thin rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <span className="text-[10px] font-mono text-text-secondary uppercase font-bold tracking-wider">Progreso de Rango de Socio</span>
            <h3 className="text-lg font-black text-text-primary flex items-center gap-2 mt-0.5">
              <Award className="w-5 h-5 text-primary" />
              <span>Nivel {companionLevel} — <span className="text-primary">{levelTitle}</span></span>
            </h3>
          </div>
          <div className="text-right font-mono text-xs text-text-secondary">
            Visitas Totales: <strong className="text-text-primary">{totalVisits}</strong> asistencias
          </div>
        </div>

        {/* Level bar slider gauge */}
        <div className="space-y-1.5">
          <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-3.5 overflow-hidden border border-border-thin flex">
            <div 
              className="bg-primary h-full transition-all duration-700 ease-out rounded-full shadow-[0_0_12px_rgba(14,165,233,0.3)]" 
              style={{ width: `${progressRatio}%` }}
            />
          </div>
          <div className="flex justify-between font-mono text-[10px] text-text-secondary">
            <span>Nivel {companionLevel}</span>
            <span>{progressRatio}% para subir de rango</span>
            <span>Nivel {companionLevel + 1} ({nextLevelVisitsTarget} visitas)</span>
          </div>
        </div>
      </div>

      {/* Achievements grid cards */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-bold text-text-secondary uppercase tracking-widest pl-1">
          Vitrina de Medallas y Reputación
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {badgesList.map((badge) => {
            const isUnlocked = badge.desbloqueado;
            // Vector icons in monochome look
            return (
              <div 
                key={badge.id}
                className={`bg-bg-paper border rounded-2xl p-5 shadow-xs transition-all relative overflow-hidden flex flex-col justify-between h-64 ${
                  isUnlocked 
                    ? 'border-primary/40' 
                    : 'border-border-thin opacity-75'
                }`}
              >
                {/* Visual decoration inside card */}
                {isUnlocked && (
                  <div className="absolute top-[-10px] right-[-1s0px] w-20 h-20 bg-primary/5 rounded-full filter blur-xl pointer-events-none" />
                )}

                {/* Top section with icon and locked state */}
                <div className="flex justify-between items-start">
                  <div className={`p-3.5 rounded-xl border flex items-center justify-center transition-all ${
                    isUnlocked 
                      ? 'bg-primary/10 border-primary/30 text-primary animate-pulse' 
                      : 'bg-neutral-100 dark:bg-neutral-800 border-border-thin text-text-secondary'
                  }`}>
                    {badge.tipoIcono === 'asistencia' && <Flame className="w-6 h-6" />}
                    {badge.tipoIcono === 'madrugador' && <Clock className="w-6 h-6" />}
                    {badge.tipoIcono === 'fuerza' && <Dumbbell className="w-6 h-6" />}
                  </div>

                  <div className={`text-[10px] uppercase font-mono font-bold px-2 py-1 rounded-lg border ${
                    isUnlocked 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' 
                      : 'bg-neutral-100 dark:bg-neutral-800 border-border-thin text-text-secondary'
                  } flex items-center gap-1`}>
                    {isUnlocked ? (
                      <>
                        <Unlock className="w-3 h-3" />
                        <span>Desbloqueada</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>Bloqueada</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Subtitle and Description */}
                <div className="space-y-1.5 mt-4">
                  <h4 className={`text-base font-black tracking-tight ${isUnlocked ? 'text-text-primary' : 'text-text-secondary line-through'}`}>
                    {badge.titulo}
                  </h4>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {badge.descripcion}
                  </p>
                </div>

                {/* Require status footer info */}
                <div className="mt-4 pt-3.5 border-t border-border-thin/60 flex items-center justify-between text-[10px] font-mono text-text-secondary">
                  <div className="flex flex-col">
                    <span className="text-[9px] uppercase font-bold text-text-secondary">Progreso</span>
                    <span className={`font-semibold mt-0.5 ${isUnlocked ? 'text-primary' : 'text-text-secondary text-[11px]'}`}>
                      {badge.progresoActual}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[8px] uppercase block font-bold text-text-secondary">Requisito</span>
                    <span className="block mt-0.5 text-text-primary font-sans font-semibold line-clamp-1 truncate max-w-[120px]" title={badge.requisito}>
                      {badge.requisito}
                    </span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Small interactive motivator widget card */}
      <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl flex items-start gap-4 leading-relaxed">
        <Sparkles className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wider">Palabra de Esteban Trainer:</h4>
          <p className="text-xs text-text-secondary">
            "La disciplina supera al talento todos los días de la semana, Marcos. Asistir al gimnasio cuando no tienes deseos y superar las marcas del peso propuesto de 80kg es el único camino real para romper tus mesetas de hipertrofia muscular. El torniqueteBody Solid no miente."
          </p>
        </div>
      </div>

    </div>
  );
}
