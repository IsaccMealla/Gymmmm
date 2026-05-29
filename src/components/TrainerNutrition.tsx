import React, { useEffect, useState } from 'react';
import { 
  Apple, 
  Trash2, 
  Plus, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  Search,
  Scale,
  Activity,
  Flame,
  ArrowRight,
  Sparkles,
  ClipboardList,
  ChevronDown
} from 'lucide-react';
import { Member, NutritionPlan, MealComida, MealType } from '../types';

interface SimulatedFood {
  nombre: string;
  proteinas: number; // por cada 100g o unidad
  carbohidratos: number;
  grasas: number;
  calorias: number;
  porcionDefault: string;
}

const FOOD_DATABASE: SimulatedFood[] = [
  { nombre: "Pechuga de pollo cocida", proteinas: 31, carbohidratos: 0, grasas: 4, calorias: 165, porcionDefault: "100g" },
  { nombre: "Huevo entero cocido", proteinas: 6, carbohidratos: 1, grasas: 5, calorias: 78, porcionDefault: "1 unidad" },
  { nombre: "Clara de huevo", proteinas: 4, carbohidratos: 0, grasas: 0, calorias: 17, porcionDefault: "1 unidad" },
  { nombre: "Avena en hojuelas", proteinas: 13, carbohidratos: 66, grasas: 7, calorias: 379, porcionDefault: "100g" },
  { nombre: "Arroz blanco cocido", proteinas: 3, carbohidratos: 28, grasas: 0, calorias: 130, porcionDefault: "100g" },
  { nombre: "Yogur griego descremado", proteinas: 10, carbohidratos: 4, grasas: 0, calorias: 59, porcionDefault: "100g" },
  { nombre: "Palta / Aguacate", proteinas: 2, carbohidratos: 8, grasas: 15, calorias: 160, porcionDefault: "100g" },
  { nombre: "Banana / Plátano", proteinas: 1, carbohidratos: 27, grasas: 0, calorias: 105, porcionDefault: "1 unidad" },
  { nombre: "Whey Protein Isolate", proteinas: 25, carbohidratos: 1, grasas: 1, calorias: 120, porcionDefault: "1 scoop (30g)" },
  { nombre: "Almendras", proteinas: 6, carbohidratos: 6, grasas: 15, calorias: 170, porcionDefault: "30g" },
  { nombre: "Atún de agua enlatado", proteinas: 25, carbohidratos: 0, grasas: 1, calorias: 116, porcionDefault: "100g" },
  { nombre: "Carne vacuna magra magra", proteinas: 26, carbohidratos: 0, grasas: 8, calorias: 190, porcionDefault: "100g" },
  { nombre: "Batata o Camote dulce cocido", proteinas: 2, carbohidratos: 20, grasas: 0, calorias: 90, porcionDefault: "100g" },
  { nombre: "Lentejas cocidas", proteinas: 9, carbohidratos: 20, grasas: 0, calorias: 116, porcionDefault: "100g" },
  { nombre: "Queso Port Salut Light", proteinas: 20, carbohidratos: 1, grasas: 12, calorias: 195, porcionDefault: "100g" }
];

export default function TrainerNutrition() {
  const [clients, setClients] = useState<Member[]>([]);
  const [selectedClient, setSelectedClient] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states for full NutritionPlan
  const [metaCalorias, setMetaCalorias] = useState(2000);
  const [metaProteinas, setMetaProteinas] = useState(150);
  const [metaCarbohidratos, setMetaCarbohidratos] = useState(200);
  const [metaGrasas, setMetaGrasas] = useState(70);
  const [comidas, setComidas] = useState<MealComida[]>([]);

  // Meal Tab interactive state
  const MEAL_TYPES: MealType[] = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena', 'Post-Entrenamiento'];
  const [activeMealTab, setActiveMealTab] = useState<MealType>('Desayuno');

  // Food Search simulated state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SimulatedFood[]>([]);

  // Local state for editing currently active meal
  const currentMealEditable = comidas.find(c => c.tipo === activeMealTab) || {
    id: `meal-${activeMealTab.toLowerCase()}`,
    tipo: activeMealTab,
    alimentosSelected: '',
    proteinas: 0,
    carbohidratos: 0,
    grasas: 0,
    calorias: 0,
    instrucciones: ''
  };

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClient) {
      fetchNutritionPlan(selectedClient.id);
    }
  }, [selectedClient]);

  useEffect(() => {
    // Filter database
    if (searchQuery.trim() === '') {
      setSearchResults([]);
    } else {
      const q = searchQuery.toLowerCase();
      const filtered = FOOD_DATABASE.filter(f => f.nombre.toLowerCase().includes(q));
      setSearchResults(filtered);
    }
  }, [searchQuery]);

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/members');
      if (response.ok) {
        const data = await response.json();
        // Filtramos por rol "client"
        const clientsOnly = data.filter((m: any) => m.rol === 'client');
        setClients(clientsOnly);
        if (clientsOnly.length > 0) {
          setSelectedClient(clientsOnly[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching clients:', err);
      setError('No se pudo establecer conexión con los miembros de Body Solid.');
    } finally {
      setLoading(false);
    }
  };

  const fetchNutritionPlan = async (clientId: string) => {
    setLoading(true);
    setSuccess(null);
    try {
      const response = await fetch(`/api/nutrition/${clientId}`);
      if (response.ok) {
        const data: NutritionPlan = await response.json();
        setMetaCalorias(data.metaCalorias);
        setMetaProteinas(data.metaProteinas);
        setMetaCarbohidratos(data.metaCarbohidratos);
        setMetaGrasas(data.metaGrasas);
        setComidas(data.comidas || []);
      }
    } catch (err) {
      console.error('Error fetching plan:', err);
      setError('Error al recuperar plan de nutrición.');
    } finally {
      setLoading(false);
    }
  };

  // Update specific values in comidas array for the active meal
  const updateActiveMeal = (updates: Partial<MealComida>) => {
    setComidas(prev => {
      const exists = prev.some(c => c.tipo === activeMealTab);
      if (exists) {
        return prev.map(c => c.tipo === activeMealTab ? { ...c, ...updates } : c);
      } else {
        return [...prev, {
          id: `meal-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          tipo: activeMealTab,
          alimentosSelected: '',
          proteinas: 0,
          carbohidratos: 0,
          grasas: 0,
          calorias: 0,
          instrucciones: '',
          ...updates
        }];
      }
    });
  };

  // Auto add food from simulated list
  const handleSelectFood = (food: SimulatedFood) => {
    const currentAlimentos = currentMealEditable.alimentosSelected;
    const additionalText = currentAlimentos 
      ? `, ${food.nombre} (${food.porcionDefault})`
      : `${food.nombre} (${food.porcionDefault})`;
    
    updateActiveMeal({
      alimentosSelected: additionalText,
      proteinas: currentMealEditable.proteinas + food.proteinas,
      carbohidratos: currentMealEditable.carbohidratos + food.carbohidratos,
      grasas: currentMealEditable.grasas + food.grasas,
      calorias: currentMealEditable.calorias + food.calorias
    });

    setSearchQuery('');
    setSearchResults([]);
  };

  // Submit whole nutritional plan to client
  const handleSubmitPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;

    setSaveLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/nutrition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: selectedClient.id,
          entrenadorNombre: "Esteban Trainer (ENTRENADOR)",
          metaCalorias,
          metaProteinas,
          metaCarbohidratos,
          metaGrasas,
          comidas
        })
      });

      if (response.ok) {
        setSuccess(`¡Plan de nutrición asignado con éxito a ${selectedClient.nombre}! Se ha enviado una campana de notificación inmediata.`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setError('Expiró el token del servidor o los datos son inválidos.');
      }
    } catch (err) {
      console.error('Error saving plan:', err);
      setError('Error de comunicación con base de datos.');
    } finally {
      setSaveLoading(false);
    }
  };

  // Clear current active meal info
  const handleClearMeal = () => {
    updateActiveMeal({
      alimentosSelected: '',
      proteinas: 0,
      carbohidratos: 0,
      grasas: 0,
      calorias: 0,
      instrucciones: ''
    });
  };

  // Calculate sum counts currently saved across all comidas
  const sumProteins = comidas.reduce((acc, c) => acc + c.proteinas, 0);
  const sumCarbs = comidas.reduce((acc, c) => acc + c.carbohidratos, 0);
  const sumFats = comidas.reduce((acc, c) => acc + c.grasas, 0);
  const sumCalories = comidas.reduce((acc, c) => acc + c.calorias, 0);

  return (
    <div className="space-y-6 animate-fadeIn font-sans">
      {/* Header Banner */}
      <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-1.5 text-primary mb-1">
            <Apple className="w-5 h-5 text-primary" />
            <span className="text-xs font-mono uppercase font-bold tracking-wider">Módulo de Prescripción Dietética</span>
          </div>
          <h1 className="text-2xl font-black text-text-primary tracking-tight">Prescribir / Asignar Nutrición</h1>
          <p className="text-xs text-text-secondary mt-1">
            Diseña objetivos calóricos totales y dosifica los macronutrientes por comidas diarias para tus socios de Body Solid.
          </p>
        </div>
      </div>

      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl text-xs font-mono flex items-center gap-2.5">
          <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl text-xs font-mono flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Side Client Selector panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-bg-paper border border-border-thin rounded-2xl p-4 shadow-xs">
            <h3 className="text-xs font-mono uppercase font-bold text-text-secondary tracking-widest mb-3">
              Seleccionar Socio
            </h3>
            
            <div className="space-y-1 max-h-[300px] overflow-y-auto">
              {clients.map(cli => {
                const isSelected = selectedClient?.id === cli.id;
                return (
                  <button
                    key={cli.id}
                    onClick={() => setSelectedClient(cli)}
                    className={`w-full text-left p-3 rounded-xl border transition flex flex-col gap-1 cursor-pointer select-none text-xs ${isSelected ? 'bg-primary/10 border-primary text-text-primary font-bold' : 'bg-transparent border-transparent hover:bg-neutral-50 dark:hover:bg-neutral-800/10 text-text-secondary'}`}
                  >
                    <span className="font-semibold text-text-primary">{cli.nombre}</span>
                    <span className="text-[10px] text-text-secondary font-mono">{cli.email}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Summary of Calculated Macrostates */}
          <div className="bg-bg-paper border border-border-thin rounded-2xl p-4 shadow-xs space-y-4">
            <h4 className="text-xs font-mono uppercase font-bold text-text-secondary tracking-widest">
              Total Computado Acumulado
            </h4>
            
            <div className="space-y-3 font-mono text-[11px]">
              <div className="flex justify-between items-center pb-2 border-b border-border-thin">
                <span className="text-text-secondary">Calorías:</span>
                <span className="font-bold text-text-primary text-xs">
                  {sumCalories} <span className="text-text-secondary font-normal">/ {metaCalorias} kcal</span>
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-border-thin">
                <span className="text-text-secondary">Proteínas:</span>
                <span className="font-bold text-emerald-500">
                  {sumProteins}g <span className="text-text-secondary font-normal">/ {metaProteinas}g</span>
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-border-thin">
                <span className="text-text-secondary">Carbohidratos:</span>
                <span className="font-bold text-sky-500">
                  {sumCarbs}g <span className="text-text-secondary font-normal">/ {metaCarbohidratos}g</span>
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">Grasas:</span>
                <span className="font-bold text-amber-500">
                  {sumFats}g <span className="text-text-secondary font-normal">/ {metaGrasas}g</span>
                </span>
              </div>
            </div>

            {sumCalories > metaCalorias && (
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-lg text-[10px] font-mono flex gap-1.5 leading-relaxed">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>Las calorías computadas por comida superan la meta física establecida.</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side Main Form planning area */}
        <div className="lg:col-span-3 space-y-6">
          {loading ? (
            <div className="bg-bg-paper border border-border-thin rounded-2xl p-12 text-center text-xs font-mono text-text-secondary flex flex-col items-center justify-center gap-3">
              <Activity className="w-8 h-8 text-primary animate-spin" />
              <span>Sincronizando expediente alimentario Body Solid...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmitPlan} className="space-y-6">
              
              {/* Daily Metas Input Grid */}
              <div className="bg-bg-paper border border-border-thin rounded-2xl p-6 shadow-xs space-y-4">
                <h3 className="text-xs font-mono uppercase font-bold text-text-secondary tracking-widest flex items-center gap-1.5 border-b border-border-thin pb-3">
                  <Scale className="w-4 h-4 text-primary" /> Establecer Metas Físicas Diarias (Socio: {selectedClient?.nombre})
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-text-secondary uppercase mb-1 font-mono">Meta de Calorías (kcal)</label>
                    <input
                      type="number"
                      required
                      min={100}
                      value={metaCalorias}
                      onChange={(e) => setMetaCalorias(Number(e.target.value))}
                      className="w-full bg-bg-default border border-border-thin rounded-lg p-2.5 text-xs font-mono font-bold text-text-primary focus:border-primary outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-text-secondary uppercase mb-1 font-mono">Proteínas Diarias (g)</label>
                    <input
                      type="number"
                      required
                      min={10}
                      value={metaProteinas}
                      onChange={(e) => setMetaProteinas(Number(e.target.value))}
                      className="w-full bg-bg-default border border-border-thin rounded-lg p-2.5 text-xs font-mono font-bold text-emerald-500 focus:border-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-text-secondary uppercase mb-1 font-mono">Carbohidratos Diarios (g)</label>
                    <input
                      type="number"
                      required
                      min={10}
                      value={metaCarbohidratos}
                      onChange={(e) => setMetaCarbohidratos(Number(e.target.value))}
                      className="w-full bg-bg-default border border-border-thin rounded-lg p-2.5 text-xs font-mono font-bold text-sky-500 focus:border-sky-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-text-secondary uppercase mb-1 font-mono">Grasas Diarias (g)</label>
                    <input
                      type="number"
                      required
                      min={5}
                      value={metaGrasas}
                      onChange={(e) => setMetaGrasas(Number(e.target.value))}
                      className="w-full bg-bg-default border border-border-thin rounded-lg p-2.5 text-xs font-mono font-bold text-amber-500 focus:border-amber-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Day's Meals Tabs and Custom Elements Builder */}
              <div className="bg-bg-paper border border-border-thin rounded-2xl p-6 shadow-xs space-y-6">
                <div>
                  <h3 className="text-xs font-mono uppercase font-bold text-text-secondary tracking-widest border-b border-border-thin pb-3 mb-4">
                    Bloqueador e Instructor de Comidas
                  </h3>
                  
                  {/* Tabs bar */}
                  <div className="flex border-b border-border-thin overflow-x-auto gap-1">
                    {MEAL_TYPES.map(tab => {
                      const isActive = activeMealTab === tab;
                      const size = comidas.find(c => c.tipo === tab)?.alimentosSelected ? '●' : '';
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setActiveMealTab(tab)}
                          className={`py-2.5 px-4 font-mono font-semibold text-xs border-b-2 transition flex items-center gap-1 whitespace-nowrap cursor-pointer ${isActive ? 'border-primary text-primary font-bold' : 'border-transparent text-text-secondary hover:text-text-primary'}`}
                        >
                          <span>{tab}</span>
                          {size && <span className="text-[8px] text-emerald-500 ml-0.5">{size}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tab content editor */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  
                  {/* Left Column - Alimentos text input & instructions */}
                  <div className="md:col-span-3 space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-text-secondary uppercase mb-1 font-mono">Alimentos Prescritos</label>
                      <textarea
                        value={currentMealEditable.alimentosSelected}
                        onChange={(e) => updateActiveMeal({ alimentosSelected: e.target.value })}
                        placeholder="Ej: Avena en hojuelas (100g), Huevo entero (2 unidades)... o busca en el panel lateral."
                        className="w-full min-h-[80px] bg-bg-default border border-border-thin rounded-xl p-2.5 text-xs font-medium text-text-primary outline-none focus:border-primary font-sans leading-relaxed"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-text-secondary uppercase mb-1 font-mono">Instrucciones de Preparación</label>
                      <textarea
                        value={currentMealEditable.instrucciones || ''}
                        onChange={(e) => updateActiveMeal({ instrucciones: e.target.value })}
                        placeholder="Instrucciones específicas de dosificación, horarios, preparación térmica u otros detalles vitales."
                        className="w-full min-h-[100px] bg-bg-default border border-border-thin rounded-xl p-2.5 text-xs font-medium text-text-primary outline-none focus:border-primary font-sans leading-relaxed"
                      />
                    </div>

                    {/* Active meal macronutrient sliders/inputs */}
                    <div className="grid grid-cols-4 gap-3 bg-bg-default p-4 rounded-xl border border-border-thin">
                      <div>
                        <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1 font-mono">Calorías</label>
                        <input
                          type="number"
                          value={currentMealEditable.calorias || 0}
                          onChange={(e) => updateActiveMeal({ calorias: Number(e.target.value) })}
                          className="w-full bg-bg-paper border border-border-thin rounded-lg p-2 text-xs font-mono font-bold text-center text-text-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1 font-mono">Proteína (g)</label>
                        <input
                          type="number"
                          value={currentMealEditable.proteinas || 0}
                          onChange={(e) => updateActiveMeal({ proteinas: Number(e.target.value) })}
                          className="w-full bg-bg-paper border border-border-thin rounded-lg p-2 text-xs font-mono font-bold text-center text-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1 font-mono">Carbo (g)</label>
                        <input
                          type="number"
                          value={currentMealEditable.carbohidratos || 0}
                          onChange={(e) => updateActiveMeal({ carbohidratos: Number(e.target.value) })}
                          className="w-full bg-bg-paper border border-border-thin rounded-lg p-2 text-xs font-mono font-bold text-center text-sky-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1 font-mono">Grasas (g)</label>
                        <input
                          type="number"
                          value={currentMealEditable.grasas || 0}
                          onChange={(e) => updateActiveMeal({ grasas: Number(e.target.value) })}
                          className="w-full bg-bg-paper border border-border-thin rounded-lg p-2 text-xs font-mono font-bold text-center text-amber-500"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleClearMeal}
                        className="p-2 border border-border-thin hover:bg-neutral-50 dark:hover:bg-neutral-800 text-text-secondary text-[11px] font-mono rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Resetear bloque</span>
                      </button>
                    </div>
                  </div>

                  {/* Right Column - Simulated Food Database lookup */}
                  <div className="md:col-span-2 border-l border-border-thin pl-0 md:pl-6 space-y-4">
                    <label className="block text-[10px] font-bold text-text-secondary uppercase font-mono">
                      Buscador de Alimentos Body Solid
                    </label>
                    
                    <div className="relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar pollo, huevo, avena..."
                        className="w-full bg-bg-default border border-border-thin rounded-lg p-2 pl-8 text-xs font-medium outline-none focus:border-primary text-text-primary"
                      />
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-3 text-text-secondary" />
                    </div>

                    {/* Results list */}
                    <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                      {searchResults.length === 0 && searchQuery.trim() !== '' ? (
                        <div className="text-center p-4 text-[10px] text-text-secondary font-mono">
                          Sin resultados coincidentes.
                        </div>
                      ) : searchResults.length === 0 ? (
                        <div className="p-3 bg-bg-default rounded-xl border border-border-thin text-[10px] text-text-secondary font-mono leading-relaxed space-y-2">
                          <p className="font-bold uppercase text-primary">Sugerencias rápidas:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {FOOD_DATABASE.slice(0, 5).map(f => (
                              <button
                                key={f.nombre}
                                type="button"
                                onClick={() => handleSelectFood(f)}
                                className="bg-bg-paper hover:border-primary/40 border border-border-thin text-text-primary p-1.5 px-2.5 rounded-lg text-[9px] transition font-sans cursor-pointer font-semibold outline-none"
                              >
                                + {f.nombre}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        searchResults.map(f => (
                          <button
                            key={f.nombre}
                            type="button"
                            onClick={() => handleSelectFood(f)}
                            className="w-full text-left p-2.5 rounded-xl bg-bg-default border border-border-thin hover:border-primary/40 transition flex justify-between items-center text-[11px] cursor-pointer"
                          >
                            <div>
                              <p className="font-semibold text-text-primary">{f.nombre}</p>
                              <p className="text-[9px] text-text-secondary font-mono mt-0.5">Porción: {f.porcionDefault}</p>
                            </div>
                            <div className="text-right text-[10px] font-mono text-text-secondary">
                              <p className="font-bold text-primary">{f.calorias} cal</p>
                              <p className="text-[9px]">P:{f.proteinas}g C:{f.carbohidratos}g</p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              </div>

              {/* Submit panel bar */}
              <div className="bg-bg-paper border border-border-thin rounded-2xl p-4 shadow-xs flex justify-between items-center">
                <span className="text-[10px] font-mono text-text-secondary uppercase">
                  Entrenador Activo: Esteban Trainer
                </span>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="bg-primary hover:bg-primary-hover text-white text-xs font-bold py-2.5 px-6 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition disabled:opacity-50"
                >
                  {saveLoading ? 'Enviando transcripción...' : `Publicar Plan de Alimentación`}
                </button>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
}
