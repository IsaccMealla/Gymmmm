export type AppRole = 'admin' | 'trainer' | 'client';
export type MemberEstado = 'activo' | 'inactivo';

export interface UserSession {
  token: string;
  id: string;
  username: string;
  nombre: string;
  rol: AppRole;
  email: string;
  estado: MemberEstado;
}

export interface Member {
  id: string;
  username: string;
  nombre: string;
  email: string;
  rol: AppRole;
  estado: MemberEstado;
  telefono: string;
  fechaNacimiento: string;
  fechaIngreso: string;
  planAsignado?: 'mensual' | 'trimestral' | 'anual';
  vencimientoMembresia?: string;
}

export interface Exercise {
  nombre: string;
  series: number;
  repeticiones: string;
  notas: string;
  diaSemana?: 'dia_1' | 'dia_2' | 'dia_3' | 'dia_4' | 'dia_5' | string;
  rpeIntensidad?: string;
  pesoSugerido?: string;
  grupoMuscular?: string;
}


export interface Routine {
  id: string;
  clientId: string;
  nombreClient: string;
  titulo: string;
  instructor: string;
  ejercicios: Exercise[];
  fechaModificado: string;
}

export interface Checkin {
  id: string;
  clientId: string;
  fecha: string;
  tipo: string;
  clientNombre?: string;
}

export interface BiometricMeasure {
  id: string;
  clientId: string;
  fecha: string;
  peso: number;
  porcentajeGrasa: number;
  porcentajeMusculo: number;
  brazo: number;
  cintura: number;
  pierna: number;
  imc: number;
}

export interface WorkoutHistory {
  id: string;
  clientId: string;
  fecha: string;
  ejercicio: string;
  pesoLevantado: number;
  seriesCompletadas: number;
  repeticionesCompletadas: string;
  rpe: string;
  notas?: string;
}

export type MealType = 'Desayuno' | 'Almuerzo' | 'Merienda' | 'Cena' | 'Post-Entrenamiento';

export interface MealComida {
  id: string;
  tipo: MealType;
  alimentosSelected: string;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
  calorias: number;
  instrucciones?: string;
}

export interface NutritionPlan {
  clientId: string;
  entrenadorNombre: string;
  fechaActualizado: string;
  metaCalorias: number;
  metaProteinas: number;
  metaCarbohidratos: number;
  metaGrasas: number;
  comidas: MealComida[];
}

export interface UserNotification {
  id: string;
  clientId: string;
  contenido: string;
  tipo: 'warning' | 'info' | 'success' | 'alert';
  leido: boolean;
  fechaCreacion: string;
}


