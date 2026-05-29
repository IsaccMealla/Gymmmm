import React, { useEffect, useState } from 'react';
import { 
  Apple, 
  Activity, 
  Flame, 
  CheckCircle,
  AlertCircle,
  Clock,
  User,
  Utensils,
  BookOpen,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { UserSession, NutritionPlan, MealComida } from '../types';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend 
} from 'recharts';

interface ClientNutritionProps {
  session: UserSession;
}

export default function ClientNutrition({ session }: ClientNutritionProps) {
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Interactive expanded meal details state
  const [expandedMeal, setExpandedMeal] = useState<string | null>('Desayuno');

  const fetchNutritionPlan = async () => {
    try {
      const response = await fetch(`/api/nutrition/${session.id}`);
      if (response.ok) {
        const data = await response.json();
        setPlan(data);
      } else {
        setError("Error al recuperar el plan del servidor.");
      }
    } catch (err) {
      console.error("Error fetching client nutrition plan:", err);
      setError("No se pudo conectar al servidor de control nutricional.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNutritionPlan();
  }, [session.id]);

  if (loading) {
    return (
      <div className="bg-bg-paper border border-border-thin rounded-2xl p-12 text-center text-xs font-mono text-text-secondary flex flex-col items-center justify-center gap-3">
        <Activity className="w-8 h-8 text-primary animate-spin" />
        <span>Sincronizando plan alimenticio certificado de {session.nombre}...</span>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="bg-bg-paper border border-border-thin rounded-2xl p-6 shadow-xs text-center">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
        <p className="text-xs font-mono text-text-secondary">{error || "No se ha encontrado un plan nutricional asignado."}</p>
      </div>
    );
  }

  // Calculate stats from meals
  const sumProteins = plan.comidas?.reduce((acc, c) => acc + c.proteinas, 0) || 0;
  const sumCarbs = plan.comidas?.reduce((acc, c) => acc + c.carbohidratos, 0) || 0;
  const sumFats = plan.comidas?.reduce((acc, c) => acc + c.grasas, 0) || 0;
  const sumCalories = plan.comidas?.reduce((acc, c) => acc + c.calorias, 0) || 0;

  // Pie chart data representation of current macros
  const macroPieData = [
    { name: 'Proteínas (g)', value: sumProteins || 1, color: '#10B981' }, // emerald
    { name: 'Carbohidratos (g)', value: sumCarbs || 1, color: '#0EA5E9' }, // sky blue
    { name: 'Grasas (g)', value: sumFats || 1, color: '#F59E0B' } // amber
  ];

  const getPercentage = (value: number, total: number) => {
    if (!total) return 0;
    return Math.round((value / total) * 100);
  };

  return (
    <div className="space-y-6 animate-fadeIn font-sans select-none">
      
      {/* Title Banner */}
      <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-xs relative">
        <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500 rounded-l-2xl" />
        <div>
          <div className="flex items-center gap-1.5 text-emerald-500 mb-1">
            <Apple className="w-5 h-5 text-emerald-500" />
            <span className="text-xs font-mono uppercase font-bold tracking-wider">Planificación Nutricional de Alto Rendimiento</span>
          </div>
          <h1 className="text-2xl font-black text-text-primary tracking-tight">Mi Plan de Alimentación</h1>
          <p className="text-xs text-text-secondary mt-1">
            Revisa tus raciones diarias, macronutrientes dosificados e instrucciones de preparación del equipo de Body Solid.
          </p>
        </div>
        <div className="text-right flex flex-col gap-1 md:items-end justify-center">
          <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-text-secondary">Instructor Responsable</span>
          <span className="text-xs font-bold text-text-primary bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
            {plan.entrenadorNombre}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Grid: Meals assigned in modules */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-bg-paper border border-border-thin rounded-2xl p-6 shadow-xs">
            <h3 className="text-sm font-black text-text-primary tracking-tight mb-4 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-emerald-500" /> Estructura de Comidas por Bloques
            </h3>

            {plan.comidas && plan.comidas.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-text-secondary bg-bg-default rounded-xl border border-border-thin">
                <AlertCircle className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                No has recibido bloques de alimentación prescritos para hoy.
              </div>
            ) : (
              <div className="space-y-3">
                {plan.comidas?.map((meal) => {
                  const isExpanded = expandedMeal === meal.tipo;
                  return (
                    <div 
                      key={meal.id}
                      className={`border rounded-xl transition overflow-hidden bg-bg-default ${isExpanded ? 'border-emerald-500/40 bg-emerald-500/[0.01]' : 'border-border-thin'}`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedMeal(isExpanded ? null : meal.tipo)}
                        className="w-full p-4 text-left flex justify-between items-center cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800/10 transition"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold font-mono text-emerald-500 uppercase tracking-wider bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20">
                            {meal.tipo}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-text-primary">{meal.alimentosSelected}</p>
                            <p className="text-[10px] text-text-secondary mt-0.5 font-mono">
                              Cals: <span className="font-bold text-text-primary">{meal.calorias}</span> kcal • P: {meal.proteinas}g • C: {meal.carbohidratos}g • G: {meal.grasas}g
                            </p>
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 text-text-secondary transition-transform duration-200 ${isExpanded ? 'rotate-90 text-emerald-500' : ''}`} />
                      </button>

                      {isExpanded && (
                        <div className="p-4 pt-1 border-t border-border-thin/50 text-xs text-text-primary space-y-3 bg-white dark:bg-bg-paper animate-fadeIn">
                          {meal.instrucciones ? (
                            <div className="space-y-1">
                              <span className="text-[9px] font-mono font-bold uppercase text-emerald-500 tracking-wider flex items-center gap-1">
                                <BookOpen className="w-3 h-3" /> Instrucciones de Preparación
                              </span>
                              <p className="text-text-secondary font-medium leading-relaxed bg-bg-default p-3 rounded-lg border border-border-thin">
                                {meal.instrucciones}
                              </p>
                            </div>
                          ) : (
                            <p className="text-[10px] font-mono text-text-secondary italic">Sin instrucciones de preparación añadidas.</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Grid: Pie donut chart and summary targets progress */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Pie Doughnut Macro Target Chart Card */}
          <div className="bg-bg-paper border border-border-thin rounded-2xl p-6 shadow-xs flex flex-col items-center">
            <h3 className="text-xs font-mono uppercase font-bold text-text-secondary tracking-widest text-center mb-6 self-start flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-emerald-500" /> Balances Macronutritionales ({sumCalories} Kcal al día)
            </h3>

            {/* Recharts responsive doughnut chart */}
            <div className="w-full h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {macroPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--background-paper)', 
                      borderColor: 'var(--border-thin)',
                      borderRadius: '8px',
                      fontSize: '11px',
                      color: 'var(--text-primary)'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Central text displaying relative balance */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[9px] font-mono text-text-secondary uppercase tracking-widest leading-none">Meta</span>
                <span className="text-lg font-black text-text-primary mt-1">{plan.metaCalorias}</span>
                <span className="text-[9px] font-mono font-bold text-emerald-500">KCAL</span>
              </div>
            </div>

            {/* Color keys legend */}
            <div className="grid grid-cols-3 gap-2 w-full mt-4 border-t border-border-thin pt-4">
              {macroPieData.map(entry => (
                <div key={entry.name} className="flex flex-col items-center text-center">
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
                    <span className="text-[10px] font-mono text-text-secondary font-bold truncate">
                      {entry.name.split(' ')[0]}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-text-primary mt-1">
                    {entry.value}g
                  </span>
                </div>
              ))}
            </div>

          </div>

          {/* Daily Goals detailed Progress list with bar gauges */}
          <div className="bg-bg-paper border border-border-thin rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="text-xs font-mono uppercase font-bold text-text-secondary tracking-widest flex items-center gap-1.5 border-b border-border-thin pb-3">
              <Award className="w-4 h-4 text-emerald-500" /> Rendimiento de Macronutrientes Diarios
            </h3>

            <div className="space-y-4">
              {/* Protein Goal Gauge */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-emerald-500 font-bold">Proteínas</span>
                  <span className="text-text-secondary">
                    <strong className="text-text-primary">{sumProteins}g</strong> de {plan.metaProteinas}g ({getPercentage(sumProteins, plan.metaProteinas)}%)
                  </span>
                </div>
                <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 overflow-hidden border border-border-thin/50">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, getPercentage(sumProteins, plan.metaProteinas))}%` }} 
                  />
                </div>
              </div>

              {/* Carbohydrates Goal Gauge */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-sky-500 font-bold">Carbohidratos</span>
                  <span className="text-text-secondary">
                    <strong className="text-text-primary">{sumCarbs}g</strong> de {plan.metaCarbohidratos}g ({getPercentage(sumCarbs, plan.metaCarbohidratos)}%)
                  </span>
                </div>
                <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 overflow-hidden border border-border-thin/50">
                  <div 
                    className="bg-sky-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, getPercentage(sumCarbs, plan.metaCarbohidratos))}%` }} 
                  />
                </div>
              </div>

              {/* Fats Goal Gauge */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-amber-500 font-bold">Grasas</span>
                  <span className="text-text-secondary">
                    <strong className="text-text-primary">{sumFats}g</strong> de {plan.metaGrasas}g ({getPercentage(sumFats, plan.metaGrasas)}%)
                  </span>
                </div>
                <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 overflow-hidden border border-border-thin/50">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, getPercentage(sumFats, plan.metaGrasas))}%` }} 
                  />
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
