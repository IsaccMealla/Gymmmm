import React, { useEffect, useState } from 'react';
import { 
  Dumbbell, 
  Trash2, 
  Plus, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  Activity,
  Award,
  BookOpen,
  ClipboardList
} from 'lucide-react';
import { Member, Routine, Exercise } from '../types';

export default function TrainerPanel() {
  const [clients, setClients] = useState<Member[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [selectedClient, setSelectedClient] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form State for selected client's routine
  const [routineTitle, setRoutineTitle] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([
    { nombre: '', series: 4, repeticiones: '10', notas: '', diaSemana: 'dia_1', rpeIntensidad: '', pesoSugerido: '', grupoMuscular: '' }
  ]);
  const [activeTab, setActiveTab] = useState('dia_1');

  const DAYS = [
    { id: 'dia_1', label: 'Día 1: Empuje', desc: 'Pecho, Hombros & Tríceps' },
    { id: 'dia_2', label: 'Día 2: Tracción', desc: 'Espalda & Bíceps' },
    { id: 'dia_3', label: 'Día 3: Pierna', desc: 'Cuádriceps, Isquiotibiales & Glúteos' },
    { id: 'dia_4', label: 'Día 4: Cardio / Funcional', desc: 'HIIT, Resistencia y Agilidad' },
    { id: 'dia_5', label: 'Día 5: Core / Opcional', desc: 'Abdomen, Lumbares y Estabilidad' },
  ];

  const PRESET_EXERCISES = [
    // Pecho
    { nombre: 'Press de Banca Plano con Barra', grupo: 'Pecho' },
    { nombre: 'Press de Banca Inclinado con Mancuernas', grupo: 'Pecho' },
    { nombre: 'Aperturas con Polea (Cruce de Poleas)', grupo: 'Pecho' },
    { nombre: 'Fondos en Paralelas Asistidos', grupo: 'Pecho' },
    // Espalda
    { nombre: 'Polea al Pecho Agarre Prono', grupo: 'Espalda' },
    { nombre: 'Remo con Mancuerna Unilateral', grupo: 'Espalda' },
    { nombre: 'Remo Barra T con Apoyo', grupo: 'Espalda' },
    { nombre: 'Peso Muerto Convencional', grupo: 'Espalda' },
    { nombre: 'Dominadas Libres u Asistidas', grupo: 'Espalda' },
    // Piernas
    { nombre: 'Sentadilla Libre Barra Trasera', grupo: 'Piernas' },
    { nombre: 'Prensa de Piernas 45 Grados', grupo: 'Piernas' },
    { nombre: 'Sillón de Cuádriceps (Extensiones)', grupo: 'Piernas' },
    { nombre: 'Camilla de Isquiotibiales (Curl Femoral)', grupo: 'Piernas' },
    { nombre: 'Hip Thrust con Barra Pesada', grupo: 'Piernas' },
    { nombre: 'Elevación de Talones en Máquina', grupo: 'Piernas' },
    // Brazos / Hombros
    { nombre: 'Press Militar con Mancuernas', grupo: 'Brazos' },
    { nombre: 'Vuelos Laterales con Mancuerna', grupo: 'Brazos' },
    { nombre: 'Curl con Barra W (Bíceps)', grupo: 'Brazos' },
    { nombre: 'Martillo Alternado con Mancuerna (Bíceps)', grupo: 'Brazos' },
    { nombre: 'Tríceps Polea Alta con Soga', grupo: 'Brazos' },
    { nombre: 'Copa de Tríceps Sentado', grupo: 'Brazos' },
    // Core / Cardio
    { nombre: 'Plancha Abdominal Estática', grupo: 'Core/Cardio' },
    { nombre: 'Crunch Abdominal en Polea Alta', grupo: 'Core/Cardio' },
    { nombre: 'Cinta Woodway Intervalos HIIT', grupo: 'Core/Cardio' },
    { nombre: 'Remo de Aire Concept2 HIIT', grupo: 'Core/Cardio' }
  ];

  const fetchTrainerData = async () => {
    try {
      const [membersRes, routinesRes] = await Promise.all([
        fetch('/api/members'),
        fetch('/api/routines')
      ]);

      const [membersData, routinesData] = await Promise.all([
        membersRes.json(),
        routinesRes.json()
      ]);

      // Filtrar a los miembros que tengan rol 'client'
      const cli = membersData.filter((m: any) => m.rol === 'client');
      setClients(cli);
      setRoutines(routinesData);

      // Si no hay seleccionado, seleccionar el primero
      if (cli.length > 0 && !selectedClient) {
        handleSelectClient(cli[0], routinesData);
      }
    } catch (err) {
      console.error('Error fetching trainer panel data:', err);
      setError('Error al sincronizar datos de rutinas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainerData();
  }, []);

  const handleSelectClient = (client: Member, activeRoutinesList = routines) => {
    setSelectedClient(client);
    setSuccess(null);
    setError(null);
    
    // Check if client already has a routine
    const existing = activeRoutinesList.find(r => r.clientId === client.id);
    if (existing) {
      setRoutineTitle(existing.titulo);
      // Migrate exercises so they all have a diaSemana
      const mig = existing.ejercicios.map(ex => ({
        ...ex,
        diaSemana: ex.diaSemana || 'dia_1',
        rpeIntensidad: ex.rpeIntensidad || '',
        pesoSugerido: ex.pesoSugerido || '',
        grupoMuscular: ex.grupoMuscular || '',
      }));
      setExercises(mig);
    } else {
      setRoutineTitle('Plan de Acondicionamiento Físico Integral');
      setExercises([
        { nombre: 'Press de Banca Plano con Barra', series: 4, repeticiones: '10-12 reps', notas: 'Cargar progresivamente.', diaSemana: 'dia_1', grupoMuscular: 'Pecho', rpeIntensidad: 'RPE 8', pesoSugerido: '40 kg' },
        { nombre: 'Tríceps Polea Alta con Soga', series: 4, repeticiones: '12 reps', notas: 'Sostener contracción rápida.', diaSemana: 'dia_1', grupoMuscular: 'Brazos', rpeIntensidad: 'RPE 8', pesoSugerido: '20 kg' },
        { nombre: 'Polea al Pecho Agarre Prono', series: 4, repeticiones: '12-15 reps', notas: 'Mantener la espalda recta.', diaSemana: 'dia_2', grupoMuscular: 'Espalda', rpeIntensidad: 'RPE 7', pesoSugerido: '45 kg' },
        { nombre: 'Sentadilla Libre Barra Trasera', series: 4, repeticiones: '10 reps', notas: 'Ejecución profunda ralentizada.', diaSemana: 'dia_3', grupoMuscular: 'Piernas', rpeIntensidad: 'RPE 8', pesoSugerido: '50 kg' }
      ]);
    }
  };

  const handleAddExerciseRow = () => {
    setExercises([...exercises, { 
      nombre: '', 
      series: 4, 
      repeticiones: '10-12', 
      notas: '', 
      diaSemana: activeTab,
      rpeIntensidad: '',
      pesoSugerido: '',
      grupoMuscular: '' 
    }]);
  };

  const handleRemoveExerciseRow = (index: number) => {
    if (exercises.length === 1) return;
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const handleExerciseChange = (index: number, field: keyof Exercise, value: any) => {
    const updated = [...exercises];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setExercises(updated);
  };

  const handleSaveRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;

    setError(null);
    setSuccess(null);

    // Validar campos vacíos
    if (!routineTitle.trim()) {
      setError('Ingrese un título descriptivo para la rutina.');
      return;
    }

    const hasEmptyExerciseNames = exercises.some(ex => !ex.nombre.trim());
    if (hasEmptyExerciseNames) {
      setError('Por favor, complete el nombre de todos los ejercicios programados.');
      return;
    }

    try {
      const response = await fetch('/api/routines', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientId: selectedClient.id,
          titulo: routineTitle,
          ejercicios: exercises,
          instructor: 'Esteban Trainer (ENTRENADOR)'
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo guardar la rutina.');
      }

      setSuccess(`Rutina "${routineTitle}" asignada exitosamente a ${selectedClient.nombre}.`);
      fetchTrainerData();
    } catch (err: any) {
      setError(err.message || 'Error de conexión.');
    }
  };

  if (loading) {
    return (
      <div className="p-16 text-center text-gray-500 font-mono text-xs">Obteniendo listado de socios y rutinas...</div>
    );
  }

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      
      {/* View Header */}
      <div className="bg-[#121214] border border-[#222226] p-6 rounded-2xl">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-[#00D4FF]" />
          <span className="text-xs font-mono text-[#00D4FF] uppercase tracking-wider">Planificación Física</span>
        </div>
        <h1 className="text-2xl font-black text-white mt-1">Suscripción & Asignación de Rutinas</h1>
        <p className="text-xs text-gray-400 mt-1">Crea entrenamientos personalizados de alto rendimiento en tiempo real para cada socio.</p>
      </div>

      {/* Grid container with split views */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left column: Clients List */}
        <div className="bg-[#121214] border border-[#222226] rounded-2xl p-4 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 font-mono border-b border-[#222226] pb-2">
            Socios del Gimnasio
          </h2>
          <div className="space-y-2">
            {clients.map((client) => {
              const hasRoutine = routines.some(r => r.clientId === client.id);
              const isSelected = selectedClient?.id === client.id;
              return (
                <button
                  key={client.id}
                  onClick={() => handleSelectClient(client)}
                  className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition ${
                    isSelected
                      ? 'bg-gradient-to-r from-blue-950/30 to-[#101015] border-[#00D4FF] shadow-[0_0_12px_rgba(0,212,255,0.15)]'
                      : 'bg-[#18181C] border-[#222226] hover:border-[#00D4FF]/30'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="text-xs font-extrabold text-white truncate max-w-[150px]">
                      {client.nombre}
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono block mt-0.5 truncate max-w-[150px]">
                      {client.email}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                      hasRoutine 
                        ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10' 
                        : 'bg-rose-950/40 text-rose-400 border border-rose-500/10'
                    }`}>
                      {hasRoutine ? 'Con Rutina' : 'Pendiente'}
                    </span>
                    <ChevronRight className={`w-4 h-4 text-gray-500 ${isSelected ? 'text-[#00D4FF]' : ''}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column: Form to Create/Edit Rutinas */}
        <div className="bg-[#08080C] border border-[#00D4FF]/15 rounded-2xl p-6 lg:col-span-2 space-y-6 shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
          {selectedClient ? (
            <form onSubmit={handleSaveRoutine} className="space-y-6">
              
              {/* Form title */}
              <div className="border-b border-[#00D4FF]/10 pb-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-gray-500 uppercase">Diseñando rutina para:</span>
                  <h3 className="text-lg font-extrabold text-white">{selectedClient.nombre}</h3>
                </div>
                <span className="text-[10px] text-[#00D4FF] font-mono bg-[#00D4FF]/10 border border-[#00D4FF]/20 px-2 py-1 rounded">
                  ESTADO: {selectedClient.estado.toUpperCase()}
                </span>
              </div>

              {/* Status messages */}
              {success && (
                <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-semibold rounded-xl flex items-center gap-2 animate-fadeIn">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{success}</span>
                </div>
              )}

              {error && (
                <div className="p-4 bg-rose-950/40 border border-rose-500/30 text-rose-400 text-xs font-semibold rounded-xl flex items-center gap-2 animate-fadeIn">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Title Routine */}
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2 font-mono">
                  Título de la Ficha / Objetivo General
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Hipertrofia Tren Posterior - Enfoque en Isquiotibiales"
                  value={routineTitle}
                  onChange={(e) => setRoutineTitle(e.target.value)}
                  className="w-full bg-[#101014] border border-[#00D4FF]/10 text-white rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#00D4FF]"
                />
              </div>

              {/* Exercises Creator with Tabs */}
              <div className="space-y-4">
                <div className="border-b border-[#00D4FF]/10 pb-3">
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2 font-mono text-left">
                    Días / Bloques de Entrenamiento (Tabs)
                  </label>
                  
                  {/* Tabs buttons */}
                  <div className="grid grid-cols-2 shadow-[0_4px_30px_rgba(0,0,0,0.5)] md:grid-cols-5 gap-1.5 p-1 bg-[#101014] rounded-xl border border-[#00D4FF]/10">
                    {DAYS.map(day => {
                      const count = exercises.filter(ex => (ex.diaSemana || 'dia_1') === day.id).length;
                      const isActive = activeTab === day.id;
                      return (
                        <button
                          key={day.id}
                          type="button"
                          onClick={() => setActiveTab(day.id)}
                          className={`py-2 px-1.5 text-[9px] sm:text-[10px] font-bold font-mono uppercase tracking-tight rounded-lg transition duration-200 cursor-pointer flex flex-col items-center justify-center gap-1 ${
                            isActive
                              ? 'bg-[#00D4FF] text-black shadow-[0_0_10px_rgba(0,212,255,0.25)]'
                              : 'text-gray-400 hover:text-white hover:bg-[#18181F]'
                          }`}
                        >
                          <span className="truncate max-w-full">{day.label.split(':')[0]}</span>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded ${isActive ? 'bg-black/10 text-black' : 'bg-zinc-950 text-gray-500'} font-black`}>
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
                      <div className="mt-2.5 px-3 py-1.5 bg-[#00D4FF]/5 rounded-lg border border-[#00D4FF]/10 text-left text-[10px] flex items-center justify-between text-[#00D4FF] font-mono font-bold uppercase tracking-wider animate-fadeIn">
                        <span>🎯 Enfoque sugerido: {selectedDay.desc}</span>
                        <span className="hidden sm:inline">{selectedDay.label}</span>
                      </div>
                    ) : null;
                  })()}
                </div>

                {/* Active Day exercises builder */}
                <div className="space-y-4 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-300 font-mono">
                      Ejercicios Planificados
                    </h4>
                    <button
                      type="button"
                      onClick={handleAddExerciseRow}
                      className="p-1 px-3 bg-blue-950/40 hover:bg-blue-900/60 border border-[#00D4FF]/25 text-[#00D4FF] font-mono font-bold text-[10px] uppercase rounded-lg flex items-center gap-1 cursor-pointer transition shadow-[0_0_8px_rgba(0,212,255,0.1)]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Añadir Fila</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {exercises.filter(ex => (ex.diaSemana || 'dia_1') === activeTab).length === 0 ? (
                      <div className="p-10 text-center border border-dashed border-[#00D4FF]/15 text-gray-400 rounded-xl space-y-2">
                        <Dumbbell className="w-8 h-8 mx-auto text-gray-600 animate-pulse" />
                        <p className="text-xs font-mono">No hay ejercicios asignados para este bloque o día.</p>
                        <button
                          type="button"
                          onClick={handleAddExerciseRow}
                          className="text-[10px] uppercase font-bold text-[#00D4FF] underline hover:text-[#33e0ff] tracking-widest block mx-auto cursor-pointer"
                        >
                          Añadir primer ejercicio hoy
                        </button>
                      </div>
                    ) : (
                      exercises.map((ex, index) => {
                        // Solamente renderizar los ejercicios del día activo
                        const belongsToActiveTab = (ex.diaSemana || 'dia_1') === activeTab;
                        if (!belongsToActiveTab) return null;

                        return (
                          <div key={index} className="p-4 bg-[#101014] border border-[#00D4FF]/15 rounded-xl space-y-3 relative group shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-[#00D4FF]/30 transition duration-200">
                            
                            {/* Preset Selection & Tool header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#00D4FF]/5 pb-2">
                              <span className="text-[10px] font-bold font-mono text-[#00D4FF] uppercase tracking-wider">
                                💪 Ejercicio #{exercises.filter((val, i) => i < index && (val.diaSemana || 'dia_1') === activeTab).length + 1}
                              </span>

                              <div className="flex items-center gap-2">
                                <span className="text-[9px] text-gray-400 font-mono uppercase font-semibold">Usar Plantilla:</span>
                                <select
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    if (!val) return;
                                    if (val === 'custom') {
                                      handleExerciseChange(index, 'nombre', '');
                                      handleExerciseChange(index, 'grupoMuscular', 'Personalizado');
                                    } else {
                                      const preset = PRESET_EXERCISES.find(p => p.nombre === val);
                                      handleExerciseChange(index, 'nombre', val);
                                      if (preset) {
                                        handleExerciseChange(index, 'grupoMuscular', preset.grupo);
                                      }
                                    }
                                  }}
                                  value={PRESET_EXERCISES.some(p => p.nombre === ex.nombre) ? ex.nombre : (ex.nombre ? 'custom' : '')}
                                  className="bg-[#08080C] border border-[#00D4FF]/10 text-white rounded px-2 py-0.5 text-[10px] outline-none focus:border-[#00D4FF] cursor-pointer"
                                >
                                  <option value="">-- Cargar Predeterminado --</option>
                                  <optgroup label="Pecho">
                                    {PRESET_EXERCISES.filter(p => p.grupo === 'Pecho').map(p => (
                                      <option key={p.nombre} value={p.nombre}>{p.nombre}</option>
                                    ))}
                                  </optgroup>
                                  <optgroup label="Espalda">
                                    {PRESET_EXERCISES.filter(p => p.grupo === 'Espalda').map(p => (
                                      <option key={p.nombre} value={p.nombre}>{p.nombre}</option>
                                    ))}
                                  </optgroup>
                                  <optgroup label="Piernas">
                                    {PRESET_EXERCISES.filter(p => p.grupo === 'Piernas').map(p => (
                                      <option key={p.nombre} value={p.nombre}>{p.nombre}</option>
                                    ))}
                                  </optgroup>
                                  <optgroup label="Brazos / Hombros">
                                    {PRESET_EXERCISES.filter(p => p.grupo === 'Brazos').map(p => (
                                      <option key={p.nombre} value={p.nombre}>{p.nombre}</option>
                                    ))}
                                  </optgroup>
                                  <optgroup label="Core / Cardio">
                                    {PRESET_EXERCISES.filter(p => p.grupo === 'Core/Cardio').map(p => (
                                      <option key={p.nombre} value={p.nombre}>{p.nombre}</option>
                                    ))}
                                  </optgroup>
                                  <option value="custom">✍️ Escribir manual...</option>
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              {/* Exercise Name */}
                              <div className="sm:col-span-2">
                                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 font-mono">
                                  Nombre del Ejercicio
                                </label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Ej. Press Militar con Mancuernas"
                                  value={ex.nombre}
                                  onChange={(e) => handleExerciseChange(index, 'nombre', e.target.value)}
                                  className="w-full bg-[#08080C] border border-[#00D4FF]/10 text-white rounded-md py-1.5 px-3 text-xs outline-none focus:border-[#00D4FF]"
                                />
                              </div>

                              {/* Muscle group */}
                              <div>
                                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 font-mono">
                                  Grupo Muscular
                                </label>
                                <input
                                  type="text"
                                  placeholder="Ej. Pecho, Hombro..."
                                  value={ex.grupoMuscular || ''}
                                  onChange={(e) => handleExerciseChange(index, 'grupoMuscular', e.target.value)}
                                  className="w-full bg-[#08080C]/40 border border-[#00D4FF]/10 text-gray-300 rounded-md py-1.5 px-3 text-xs outline-none focus:border-[#00D4FF] uppercase font-mono text-[9px] font-black"
                                />
                              </div>
                            </div>

                            {/* Series, Reps, RPE Suggestion, Suggested Weight */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#08080C]/50 p-2.5 rounded-lg border border-[#00D4FF]/5">
                              <div>
                                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 font-mono">
                                  Series
                                </label>
                                <input
                                  type="number"
                                  required
                                  placeholder="4"
                                  value={ex.series}
                                  onChange={(e) => handleExerciseChange(index, 'series', Number(e.target.value))}
                                  className="w-full bg-[#08080C] border border-[#00D4FF]/10 text-white rounded-md py-1 px-3 text-xs outline-none focus:border-[#00D4FF]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 font-mono">
                                  Reps
                                </label>
                                <input
                                  type="text"
                                  required
                                  placeholder="12 reps"
                                  value={ex.repeticiones}
                                  onChange={(e) => handleExerciseChange(index, 'repeticiones', e.target.value)}
                                  className="w-full bg-[#08080C] border border-[#00D4FF]/10 text-white rounded-md py-1 px-3 text-xs outline-none focus:border-[#00D4FF]"
                                />
                              </div>

                              {/* Technical Load details */}
                              <div>
                                <label className="block text-[10px] font-bold text-[#00D4FF] uppercase tracking-widest mb-1 font-mono">
                                  RPE / Intensidad
                                </label>
                                <select
                                  value={ex.rpeIntensidad || ''}
                                  onChange={(e) => handleExerciseChange(index, 'rpeIntensidad', e.target.value)}
                                  className="w-full bg-[#08080C] border border-[#00D4FF]/10 text-white rounded-md py-1 px-1.5 text-[10px] outline-none focus:border-[#00D4FF] cursor-pointer"
                                >
                                  <option value="">Sin definir</option>
                                  <option value="RPE 6">RPE 6 (Carga Liviana)</option>
                                  <option value="RPE 7">RPE 7 (Moderada)</option>
                                  <option value="RPE 8">RPE 8 (2 de reserva)</option>
                                  <option value="RPE 9">RPE 9 (1 de reserva)</option>
                                  <option value="RPE 10">RPE 10 (Fallo Absoluto)</option>
                                  <option value="85% 1RM">85% de 1RM</option>
                                  <option value="80% 1RM">80% de 1RM</option>
                                  <option value="75% 1RM">75% de 1RM</option>
                                  <option value="70% 1RM">70% de 1RM</option>
                                </select>
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold text-[#00D4FF] uppercase tracking-widest mb-1 font-mono">
                                  Peso Sugerido
                                </label>
                                <input
                                  type="text"
                                  placeholder="Ej. 18 kg c/u"
                                  value={ex.pesoSugerido || ''}
                                  onChange={(e) => handleExerciseChange(index, 'pesoSugerido', e.target.value)}
                                  className="w-full bg-[#08080C] border border-[#00D4FF]/10 text-white rounded-md py-1 px-3 text-xs outline-none focus:border-[#00D4FF]"
                                />
                              </div>
                            </div>

                            {/* Notes / Weight details */}
                            <div className="flex items-center gap-2">
                              <div className="flex-1">
                                <input
                                  type="text"
                                  placeholder="Notas de intensidad (Ej. Descanso 90s, RPE 8, usar cinturón)"
                                  value={ex.notas}
                                  onChange={(e) => handleExerciseChange(index, 'notas', e.target.value)}
                                  className="w-full bg-[#08080C] border border-[#00D4FF]/10 text-white rounded-md py-1.5 px-3 text-[11px] outline-none focus:border-[#00D4FF]"
                                />
                              </div>

                              {exercises.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveExerciseRow(index)}
                                  className="p-1.5 bg-[#ff2d55]/10 hover:bg-[#ff2d55]/25 text-rose-400 border border-[#ff2d55]/15 rounded-lg transition"
                                  title="Quitar ejercicio"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Complete save routine */}
              <div className="border-t border-[#222226] pt-4 flex items-center justify-end">
                <button
                  type="submit"
                  className="bg-[#00D4FF] hover:bg-[#33e0ff] text-black font-extrabold text-xs uppercase tracking-wider py-3 px-6 rounded-xl flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(0,212,255,0.2)] transition cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Asignar Ficha al Socio</span>
                </button>
              </div>

            </form>
          ) : (
            <div className="p-16 text-center text-gray-500 font-mono text-xs">
              No hay socios registrados como Clientes. Ingrese con el Admin Carlos para registrar clientes primero.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
