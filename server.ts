import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

interface Member {
  id: string;
  username: string;
  nombre: string;
  email: string;
  rol: "admin" | "trainer" | "client";
  estado: "activo" | "inactivo";
  telefono: string;
  fechaNacimiento: string;
  fechaIngreso: string;
  planAsignado?: "mensual" | "trimestral" | "anual";
  vencimientoMembresia?: string;
}

interface Routine {
  id: string;
  clientId: string;
  nombreClient: string;
  titulo: string;
  instructor: string;
  ejercicios: { 
    nombre: string; 
    series: number; 
    repeticiones: string; 
    notas: string;
    diaSemana?: string;
    grupoMuscular?: string;
    rpeIntensidad?: string;
    pesoSugerido?: string;
  }[];
  fechaModificado: string;
}

// Base de Datos en Memoria
let members: Member[] = [
  {
    id: "1",
    username: "carlos_admin",
    nombre: "Carlos Admin (ADMIN)",
    email: "carlos@bodysolid.com",
    rol: "admin",
    estado: "activo",
    telefono: "+54 11 5555-0101",
    fechaNacimiento: "1988-04-12",
    fechaIngreso: "2024-01-10",
    planAsignado: "anual",
    vencimientoMembresia: "2027-01-10",
  },
  {
    id: "2",
    username: "esteban_trainer",
    nombre: "Esteban Trainer (ENTRENADOR)",
    email: "esteban@bodysolid.com",
    rol: "trainer",
    estado: "activo",
    telefono: "+54 11 5555-0102",
    fechaNacimiento: "1992-08-25",
    fechaIngreso: "2024-02-15",
    planAsignado: "anual",
    vencimientoMembresia: "2026-12-31",
  },
  {
    id: "3",
    username: "marcos_client",
    nombre: "Marcos Cliente (CLIENTE)",
    email: "marcos@bodysolid.com",
    rol: "client",
    estado: "activo",
    telefono: "+54 11 5555-0103",
    fechaNacimiento: "1998-11-30",
    fechaIngreso: "2024-03-01",
    planAsignado: "mensual",
    vencimientoMembresia: "2026-06-25",
  },
  {
    id: "4",
    username: "sofia_client",
    nombre: "Sofia Rodríguez",
    email: "sofia@bodysolid.com",
    rol: "client",
    estado: "activo",
    telefono: "+54 11 5555-0104",
    fechaNacimiento: "2000-05-14",
    fechaIngreso: "2024-03-10",
    planAsignado: "trimestral",
    vencimientoMembresia: "2026-08-30",
  },
  {
    id: "5",
    username: "lucas_client",
    nombre: "Lucas Giménez",
    email: "lucas@bodysolid.com",
    rol: "client",
    estado: "inactivo",
    telefono: "+54 11 5555-0105",
    fechaNacimiento: "1995-01-20",
    fechaIngreso: "2024-01-20",
    planAsignado: "mensual",
    vencimientoMembresia: "2026-04-01",
  },
  {
    id: "6",
    username: "diego_client",
    nombre: "Diego Torres",
    email: "diego@bodysolid.com",
    rol: "client",
    estado: "activo",
    telefono: "+54 11 5555-0106",
    fechaNacimiento: "1990-11-15",
    fechaIngreso: "2024-05-01",
    planAsignado: "trimestral",
    vencimientoMembresia: "2026-09-30",
  },
  {
    id: "7",
    username: "valentina_client",
    nombre: "Valentina Paz",
    email: "valentina@bodysolid.com",
    rol: "client",
    estado: "activo",
    telefono: "+54 11 5555-0107",
    fechaNacimiento: "1997-02-08",
    fechaIngreso: "2024-06-12",
    planAsignado: "anual",
    vencimientoMembresia: "2026-12-15",
  },
];

interface Invoice {
  id: string;
  clientId: string;
  clientNombre: string;
  clientEmail: string;
  plan: 'mensual' | 'trimestral' | 'anual';
  monto: number;
  pasarela: 'Stripe' | 'Efectivo';
  transaccionId: string;
  estado: 'Aprobado' | 'Rechazado' | 'Pendiente';
  fecha: string;
}

let invoices: Invoice[] = [
  {
    id: "FAC-2026-9811",
    clientId: "3", // Marcos
    clientNombre: "Marcos Cliente (CLIENTE)",
    clientEmail: "marcos@bodysolid.com",
    plan: "mensual",
    monto: 30,
    pasarela: "Stripe",
    transaccionId: "ch_stripe_ref_XW982KL",
    estado: "Aprobado",
    fecha: "2026-05-25T08:00:00.000Z"
  },
  {
    id: "FAC-2026-9022",
    clientId: "4", // Sofia
    clientNombre: "Sofia Rodríguez",
    clientEmail: "sofia@bodysolid.com",
    plan: "trimestral",
    monto: 80,
    pasarela: "Stripe",
    transaccionId: "ch_stripe_ref_TR235AM",
    estado: "Aprobado",
    fecha: "2026-05-20T09:12:00.000Z"
  },
  {
    id: "FAC-2026-1182",
    clientId: "5", // Lucas (Inactivo, venció en abril)
    clientNombre: "Lucas Giménez",
    clientEmail: "lucas@bodysolid.com",
    plan: "mensual",
    monto: 30,
    pasarela: "Efectivo",
    transaccionId: "BS_CASH_REC_Y772A",
    estado: "Aprobado",
    fecha: "2026-03-01T15:30:00.000Z"
  }
];

let routines: Routine[] = [
  {
    id: "r1",
    clientId: "3", // Marcos
    nombreClient: "Marcos Cliente (CLIENTE)",
    titulo: "Hipertrofia - Plan Personalizado Completo",
    instructor: "Esteban Trainer (ENTRENADOR)",
    ejercicios: [
      { nombre: "Press de Banca con Barra", series: 4, repeticiones: "8-10 reps", notas: "Subir peso progresivamente, última serie al fallo.", diaSemana: "dia_1", grupoMuscular: "Pecho", rpeIntensidad: "RPE 9", pesoSugerido: "80 kg" },
      { nombre: "Press Inclinado con Mancuernas", series: 4, repeticiones: "10-12 reps", notas: "Controlar la fase excéntrica (3 segundos).", diaSemana: "dia_1", grupoMuscular: "Pecho", rpeIntensidad: "RPE 8", pesoSugerido: "28 kg c/u" },
      { nombre: "Fondos en Paralelas", series: 3, repeticiones: "8 reps", notas: "Mantener el torso ligeramente inclinado.", diaSemana: "dia_1", grupoMuscular: "Pecho", rpeIntensidad: "RPE 9", pesoSugerido: "Corporal" },
      { nombre: "Tríceps Polea Alta con Soga", series: 4, repeticiones: "12-15 reps", notas: "Sostener contracción de pico por 1 segundo.", diaSemana: "dia_1", grupoMuscular: "Brazos", rpeIntensidad: "RPE 8", pesoSugerido: "25 kg" },
      // Día 2: Tracción
      { nombre: "Polea al Pecho Agarre Prono", series: 4, repeticiones: "10-12 reps", notas: "Retracción escapular exagerada.", diaSemana: "dia_2", grupoMuscular: "Espalda", rpeIntensidad: "RPE 8", pesoSugerido: "65 kg" },
      { nombre: "Remo Barra T", series: 4, repeticiones: "8-10 reps", notas: "Mantener la cadera inmóvil.", diaSemana: "dia_2", grupoMuscular: "Espalda", rpeIntensidad: "RPE 9", pesoSugerido: "50 kg" },
    ],
    fechaModificado: "2026-05-28",
  },
  {
    id: "r2",
    clientId: "4", // Sofia
    nombreClient: "Sofia Rodríguez",
    instructor: "Esteban Trainer (ENTRENADOR)",
    titulo: "Construcción Postural y Piernas de Acero",
    ejercicios: [
      { nombre: "Sentadilla Libre Barra Alta", series: 4, repeticiones: "8 reps", notas: "Rango de movimiento profundo.", diaSemana: "dia_3", grupoMuscular: "Piernas", rpeIntensidad: "RPE 8", pesoSugerido: "60 kg" },
      { nombre: "Hip Thrust con Barra Pesada", series: 4, repeticiones: "10 reps", notas: "Sostener 2 segundos arriba.", diaSemana: "dia_3", grupoMuscular: "Piernas", rpeIntensidad: "RPE 9", pesoSugerido: "100 kg" },
      { nombre: "Prensa de Piernas 45°", series: 3, repeticiones: "12 reps", notas: "Colocación de pies alta para énfasis posterior.", diaSemana: "dia_3", grupoMuscular: "Piernas", rpeIntensidad: "RPE 8", pesoSugerido: "160 kg" },
      { nombre: "Peso Muerto Rumano Mancuernas", series: 3, repeticiones: "10 reps", notas: "Mantener bisagra de cadera limpia.", diaSemana: "dia_3", grupoMuscular: "Piernas", rpeIntensidad: "RPE 8", pesoSugerido: "24 kg c/u" },
    ],
    fechaModificado: "2026-05-20",
  },
];

// Check-ins históricos
let checkins = [
  { id: "c1", clientId: "3", fecha: "2026-05-29T08:00:00Z", tipo: "Entrada" },
  { id: "c2", clientId: "3", fecha: "2026-05-28T07:45:00Z", tipo: "Entrada" },
  { id: "c3", clientId: "3", fecha: "2026-05-27T18:30:00Z", tipo: "Entrada" },
  { id: "c4", clientId: "3", fecha: "2026-05-25T08:15:00Z", tipo: "Entrada" },
  { id: "c5", clientId: "3", fecha: "2026-05-24T09:00:00Z", tipo: "Entrada" },
  { id: "c6", clientId: "3", fecha: "2026-05-22T08:30:00Z", tipo: "Entrada" },
  { id: "c7", clientId: "3", fecha: "2026-05-21T07:55:00Z", tipo: "Entrada" },
  { id: "c8", clientId: "3", fecha: "2026-05-19T08:40:00Z", tipo: "Entrada" },
  { id: "c9", clientId: "3", fecha: "2026-05-18T18:00:00Z", tipo: "Entrada" },
  { id: "c10", clientId: "3", fecha: "2026-05-15T08:00:00Z", tipo: "Entrada" },
  { id: "c11", clientId: "3", fecha: "2026-05-12T08:05:00Z", tipo: "Entrada" },
  { id: "c12", clientId: "3", fecha: "2026-05-08T07:50:00Z", tipo: "Entrada" },
  { id: "c13", clientId: "3", fecha: "2026-05-05T08:30:00Z", tipo: "Entrada" },
  { id: "c14", clientId: "3", fecha: "2026-04-29T18:10:00Z", tipo: "Entrada" },
  { id: "c15", clientId: "3", fecha: "2026-04-22T08:00:00Z", tipo: "Entrada" },
  { id: "c16", clientId: "3", fecha: "2026-04-15T08:30:00Z", tipo: "Entrada" },
  { id: "c17", clientId: "4", fecha: "2026-05-29T09:12:00Z", tipo: "Entrada" },
  { id: "c18", clientId: "4", fecha: "2026-05-28T09:30:00Z", tipo: "Entrada" },
  { id: "c19", clientId: "4", fecha: "2026-05-26T18:15:00Z", tipo: "Entrada" },
  { id: "c20", clientId: "4", fecha: "2026-05-25T09:10:00Z", tipo: "Entrada" },
  { id: "c21", clientId: "6", fecha: "2026-05-12T10:00:00Z", tipo: "Entrada" },
  { id: "c22", clientId: "7", fecha: "2026-05-22T08:00:00Z", tipo: "Entrada" },
];

interface BiometricMeasure {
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

interface WorkoutHistory {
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

let measures: BiometricMeasure[] = [
  // Marcos (id: "3") biometric progression
  { id: "m1", clientId: "3", fecha: "2026-04-15", peso: 84.0, porcentajeGrasa: 20.0, porcentajeMusculo: 42.0, brazo: 39.0, cintura: 94.0, pierna: 60.0, imc: 25.9 },
  { id: "m2", clientId: "3", fecha: "2026-04-29", peso: 83.0, porcentajeGrasa: 19.2, porcentajeMusculo: 42.5, brazo: 39.5, cintura: 92.0, pierna: 60.5, imc: 25.6 },
  { id: "m3", clientId: "3", fecha: "2026-05-15", peso: 82.0, porcentajeGrasa: 18.5, porcentajeMusculo: 43.0, brazo: 40.0, cintura: 90.0, pierna: 61.0, imc: 25.3 },
  { id: "m4", clientId: "3", fecha: "2026-05-29", peso: 81.0, porcentajeGrasa: 17.8, porcentajeMusculo: 43.6, brazo: 40.5, cintura: 88.0, pierna: 61.5, imc: 25.0 },
  
  // Sofia (id: "4") biometric progression
  { id: "m5", clientId: "4", fecha: "2026-04-15", peso: 62.0, porcentajeGrasa: 26.5, porcentajeMusculo: 32.0, brazo: 28.5, cintura: 72.0, pierna: 54.0, imc: 22.8 },
  { id: "m6", clientId: "4", fecha: "2026-05-15", peso: 61.2, porcentajeGrasa: 25.2, porcentajeMusculo: 32.8, brazo: 29.0, cintura: 70.0, pierna: 54.5, imc: 22.5 },
  { id: "m7", clientId: "4", fecha: "2026-05-29", peso: 60.5, porcentajeGrasa: 24.5, porcentajeMusculo: 33.5, brazo: 29.5, cintura: 68.5, pierna: 55.0, imc: 22.2 }
];

let workoutHistory: WorkoutHistory[] = [
  // Marcos (id: "3") lift progressions: Press de Banca
  { id: "h1", clientId: "3", fecha: "2026-04-15", ejercicio: "Press de Banca con Barra", pesoLevantado: 70, seriesCompletadas: 4, repeticionesCompletadas: "10", rpe: "RPE 8" },
  { id: "h2", clientId: "3", fecha: "2026-04-29", ejercicio: "Press de Banca con Barra", pesoLevantado: 72.5, seriesCompletadas: 4, repeticionesCompletadas: "10", rpe: "RPE 8" },
  { id: "h3", clientId: "3", fecha: "2026-05-08", ejercicio: "Press de Banca con Barra", pesoLevantado: 75, seriesCompletadas: 4, repeticionesCompletadas: "9", rpe: "RPE 8.5" },
  { id: "h4", clientId: "3", fecha: "2026-05-15", ejercicio: "Press de Banca con Barra", pesoLevantado: 77.5, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 9" },
  { id: "h5", clientId: "3", fecha: "2026-05-22", ejercicio: "Press de Banca con Barra", pesoLevantado: 77.5, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 9" },
  { id: "h6", clientId: "3", fecha: "2026-05-29", ejercicio: "Press de Banca con Barra", pesoLevantado: 80, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 9" },

  // Marcos (id: "3") lift progressions: Sentadilla Libre
  { id: "h7", clientId: "3", fecha: "2026-04-15", ejercicio: "Sentadilla Libre Barra Alta", pesoLevantado: 110, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 8" },
  { id: "h8", clientId: "3", fecha: "2026-04-29", ejercicio: "Sentadilla Libre Barra Alta", pesoLevantado: 112.5, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 8" },
  { id: "h9", clientId: "3", fecha: "2026-05-08", ejercicio: "Sentadilla Libre Barra Alta", pesoLevantado: 115, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 8.5" },
  { id: "h10", clientId: "3", fecha: "2026-05-15", ejercicio: "Sentadilla Libre Barra Alta", pesoLevantado: 115, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 8.5" },
  { id: "h11", clientId: "3", fecha: "2026-05-22", ejercicio: "Sentadilla Libre Barra Alta", pesoLevantado: 120, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 9" },
  { id: "h12", clientId: "3", fecha: "2026-05-29", ejercicio: "Sentadilla Libre Barra Alta", pesoLevantado: 122.5, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 9" },

  // Marcos (id: "3") lift progressions: Peso Muerto
  { id: "h13", clientId: "3", fecha: "2026-04-15", ejercicio: "Peso Muerto", pesoLevantado: 130, seriesCompletadas: 3, repeticionesCompletadas: "5", rpe: "RPE 8" },
  { id: "h14", clientId: "3", fecha: "2026-04-29", ejercicio: "Peso Muerto", pesoLevantado: 135, seriesCompletadas: 3, repeticionesCompletadas: "5", rpe: "RPE 8" },
  { id: "h15", clientId: "3", fecha: "2026-05-08", ejercicio: "Peso Muerto", pesoLevantado: 140, seriesCompletadas: 3, repeticionesCompletadas: "5", rpe: "RPE 8.5" },
  { id: "h16", clientId: "3", fecha: "2026-05-15", ejercicio: "Peso Muerto", pesoLevantado: 140, seriesCompletadas: 3, repeticionesCompletadas: "5", rpe: "RPE 8.5" },
  { id: "h17", clientId: "3", fecha: "2026-05-22", ejercicio: "Peso Muerto", pesoLevantado: 145, seriesCompletadas: 3, repeticionesCompletadas: "5", rpe: "RPE 9" },
  { id: "h18", clientId: "3", fecha: "2026-05-29", ejercicio: "Peso Muerto", pesoLevantado: 150, seriesCompletadas: 3, repeticionesCompletadas: "5", rpe: "RPE 9" },

  // Let's add other active routine exercises for general historical display too so there are no empty sparklines!
  { id: "h19", clientId: "3", fecha: "2026-05-15", ejercicio: "Press Inclinado con Mancuernas", pesoLevantado: 24, seriesCompletadas: 4, repeticionesCompletadas: "12", rpe: "RPE 8" },
  { id: "h20", clientId: "3", fecha: "2026-05-22", ejercicio: "Press Inclinado con Mancuernas", pesoLevantado: 26, seriesCompletadas: 4, repeticionesCompletadas: "12", rpe: "RPE 8" },
  { id: "h21", clientId: "3", fecha: "2026-05-29", ejercicio: "Press Inclinado con Mancuernas", pesoLevantado: 28, seriesCompletadas: 4, repeticionesCompletadas: "12", rpe: "RPE 8" },

  { id: "h22", clientId: "3", fecha: "2026-05-15", ejercicio: "Tríceps Polea Alta con Soga", pesoLevantado: 20, seriesCompletadas: 4, repeticionesCompletadas: "15", rpe: "RPE 8" },
  { id: "h23", clientId: "3", fecha: "2026-05-22", ejercicio: "Tríceps Polea Alta con Soga", pesoLevantado: 22.5, seriesCompletadas: 4, repeticionesCompletadas: "15", rpe: "RPE 8" },
  { id: "h24", clientId: "3", fecha: "2026-05-29", ejercicio: "Tríceps Polea Alta con Soga", pesoLevantado: 25, seriesCompletadas: 4, repeticionesCompletadas: "15", rpe: "RPE 8" },

  { id: "h25", clientId: "3", fecha: "2026-05-15", ejercicio: "Polea al Pecho Agarre Prono", pesoLevantado: 60, seriesCompletadas: 4, repeticionesCompletadas: "12", rpe: "RPE 8" },
  { id: "h26", clientId: "3", fecha: "2026-05-22", ejercicio: "Polea al Pecho Agarre Prono", pesoLevantado: 60, seriesCompletadas: 4, repeticionesCompletadas: "12", rpe: "RPE 8" },
  { id: "h27", clientId: "3", fecha: "2026-05-29", ejercicio: "Polea al Pecho Agarre Prono", pesoLevantado: 65, seriesCompletadas: 4, repeticionesCompletadas: "12", rpe: "RPE 8" },

  // Sofia (id: "4") exercises
  { id: "h28", clientId: "4", fecha: "2026-05-15", ejercicio: "Sentadilla Libre Barra Alta", pesoLevantado: 50, seriesCompletadas: 4, repeticionesCompletadas: "10", rpe: "RPE 8" },
  { id: "h29", clientId: "4", fecha: "2026-05-22", ejercicio: "Sentadilla Libre Barra Alta", pesoLevantado: 55, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 8" },
  { id: "h30", clientId: "4", fecha: "2026-05-29", ejercicio: "Sentadilla Libre Barra Alta", pesoLevantado: 60, seriesCompletadas: 4, repeticionesCompletadas: "8", rpe: "RPE 8" },

  { id: "h31", clientId: "4", fecha: "2026-05-15", ejercicio: "Hip Thrust con Barra Pesada", pesoLevantado: 80, seriesCompletadas: 4, repeticionesCompletadas: "10", rpe: "RPE 8" },
  { id: "h32", clientId: "4", fecha: "2026-05-22", ejercicio: "Hip Thrust con Barra Pesada", pesoLevantado: 90, seriesCompletadas: 4, repeticionesCompletadas: "10", rpe: "RPE 8.5" },
  { id: "h33", clientId: "4", fecha: "2026-05-29", ejercicio: "Hip Thrust con Barra Pesada", pesoLevantado: 100, seriesCompletadas: 4, repeticionesCompletadas: "10", rpe: "RPE 9" }
];

interface MealComida {
  id: string;
  tipo: 'Desayuno' | 'Almuerzo' | 'Merienda' | 'Cena' | 'Post-Entrenamiento';
  alimentosSelected: string;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
  calorias: number;
  instrucciones?: string;
}

interface NutritionPlan {
  clientId: string;
  entrenadorNombre: string;
  fechaActualizado: string;
  metaCalorias: number;
  metaProteinas: number;
  metaCarbohidratos: number;
  metaGrasas: number;
  comidas: MealComida[];
}

interface UserNotification {
  id: string;
  clientId: string;
  contenido: string;
  tipo: 'warning' | 'info' | 'success' | 'alert';
  leido: boolean;
  fechaCreacion: string;
}

let nutritionPlans: NutritionPlan[] = [
  {
    clientId: "3", // Marcos
    entrenadorNombre: "Esteban Trainer (ENTRENADOR)",
    fechaActualizado: "2026-05-28T16:00:00.000Z",
    metaCalorias: 2800,
    metaProteinas: 180,
    metaCarbohidratos: 320,
    metaGrasas: 80,
    comidas: [
      {
        id: "nmeal1",
        tipo: "Desayuno",
        alimentosSelected: "Avena en hojuelas (100g), Huevo entero cocido (2 ud), Whey Protein (1 scoop)",
        proteinas: 49,
        carbohidratos: 73,
        grasas: 18,
        calorias: 651,
        instrucciones: "Mezclar la avena con agua y cocinar en microondas por 2 min. Añadir el scoop de Whey Protein al final y acompañar con los huevos cocidos enteros."
      },
      {
        id: "nmeal2",
        tipo: "Almuerzo",
        alimentosSelected: "Pechuga de pollo cocida (200g), Arroz blanco cocido (150g), Palta / Aguacate (50g)",
        proteinas: 66,
        carbohidratos: 46,
        grasas: 15,
        calorias: 585,
        instrucciones: "Cocinar el arroz al vapor. Dorar la pechuga de pollo a la plancha con sal y pimienta. Servir junto con la palta fileteada en rodajas finas."
      },
      {
        id: "nmeal3",
        tipo: "Merienda",
        alimentosSelected: "Yogur griego descremado (200g), Almendras (20g), Plátano de seda (1 ud)",
        proteinas: 23,
        carbohidratos: 38,
        grasas: 11,
        calorias: 343,
        instrucciones: "Tazón rápido: Servir el yogur griego frío, decorar con rodajas de plátano fresco y almendras enteras tostadas."
      },
      {
        id: "nmeal4",
        tipo: "Cena",
        alimentosSelected: "Carne vacuna magra (200g), Batata o Camote al horno (200g), Ensalada de hojas verdes",
        proteinas: 56,
        carbohidratos: 42,
        grasas: 16,
        calorias: 540,
        instrucciones: "Hornear las batatas cortadas en cubos con un toque de aceite de oliva. Sellar la carne magra a la plancha término medio. Acompañar con hojas de lechuga fresca."
      },
      {
        id: "nmeal5",
        tipo: "Post-Entrenamiento",
        alimentosSelected: "Whey Protein (1 scoop), Plátano de seda (1 ud)",
        proteinas: 25,
        carbohidratos: 29,
        grasas: 2,
        calorias: 230,
        instrucciones: "Preparar un batido rápido con agua fría, hielo, el scoop de proteína y comer el plátano inmediatamente finalizado el entrenamiento de fuerza."
      }
    ]
  },
  {
    clientId: "4", // Sofia
    entrenadorNombre: "Esteban Trainer (ENTRENADOR)",
    fechaActualizado: "2026-05-29T10:00:00.000Z",
    metaCalorias: 1800,
    metaProteinas: 130,
    metaCarbohidratos: 200,
    metaGrasas: 55,
    comidas: [
      {
        id: "sofmeal1",
        tipo: "Desayuno",
        alimentosSelected: "Pan integral (2 rebanadas), Queso untable descremado (30g), Huevo revuelto (2 ud)",
        proteinas: 22,
        carbohidratos: 26,
        grasas: 13,
        calorias: 310,
        instrucciones: "Tostar el pan, untar con queso y colocar por encima los huevos revueltos hechos con un rocío de aceite."
      },
      {
        id: "sofmeal2",
        tipo: "Almuerzo",
        alimentosSelected: "Pescado blanco filete (150g), Quinoa cocida (100g), Ensalada con pepino y tomate",
        proteinas: 34,
        carbohidratos: 24,
        grasas: 6,
        calorias: 290,
        instrucciones: "Cocinar la quinoa por 15 min. Sellar el filete de pescado con hierbas y jugo de limón. Servir fresca."
      }
    ]
  }
];

let notifications: UserNotification[] = [
  {
    id: "not1",
    clientId: "3", // Marcos
    contenido: "¿Otro día sin registrar tu peso? El músculo no crece por arte de magia, Marcos. Revisa tu plan hoy.",
    tipo: "warning",
    leido: false,
    fechaCreacion: new Date(Date.now() - 4 * 3600_000).toISOString()
  },
  {
    id: "not2",
    clientId: "3", // Marcos
    contenido: "Esteban te acaba de actualizar el Día 1: Pecho. Te sugirió 80kg en banca... espero que no estés pensando en bajarle al peso.",
    tipo: "alert",
    leido: false,
    fechaCreacion: new Date(Date.now() - 12 * 3600_000).toISOString()
  },
  {
    id: "not3",
    clientId: "3", // Marcos
    contenido: "Tu check-in de ayer fue un éxito. Estás a 3 sesiones de romper tu récord del mes. No lo arruines hoy.",
    tipo: "success",
    leido: false,
    fechaCreacion: new Date(Date.now() - 24 * 3600_000).toISOString()
  },
  {
    id: "not4",
    clientId: "3", // Marcos
    contenido: "¡ALERTA DE SUSCRIPCIÓN! Tu membresía de Body Solid está a punto de vencer. El torniquete no perdona a nadie, Marcos. Haz tu renovación ahora antes de rebotar.",
    tipo: "warning",
    leido: false,
    fechaCreacion: new Date(Date.now() - 48 * 3600_000).toISOString()
  },
  {
    id: "not5",
    clientId: "4", // Sofia
    contenido: "Alcanzaste tu mejor marca en Hip Thrust esta semana. ¡Excelente progresión postural, Sofia!",
    tipo: "success",
    leido: false,
    fechaCreacion: new Date(Date.now() - 2 * 3600_000).toISOString()
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API ROUTES (Always first)
  
  // 1. Sandbox & Password logins
  app.post("/api/auth/login", (req, res) => {
    const { username, password, sandboxRole } = req.body;

    // Autenticación Sandbox (Roles Carlos, Esteban, Marcos)
    if (sandboxRole) {
      let matchedMember: Member | undefined;
      
      if (sandboxRole === "admin") {
        matchedMember = members.find(m => m.rol === "admin");
      } else if (sandboxRole === "trainer") {
        matchedMember = members.find(m => m.rol === "trainer");
      } else if (sandboxRole === "client") {
        matchedMember = members.find(m => m.rol === "client");
      }

      if (matchedMember) {
        if (matchedMember.estado === "inactivo") {
          return res.status(403).json({ error: "Este usuario sandbox está inactivo." });
        }
        return res.json({
          token: `sandbox-jwt-${matchedMember.id}-${Date.now()}`,
          id: matchedMember.id,
          username: matchedMember.username,
          nombre: matchedMember.nombre,
          rol: matchedMember.rol,
          email: matchedMember.email,
          estado: matchedMember.estado,
        });
      }
    }

    // Autenticación por credenciales estandar (para simulación libre de login)
    const user = members.find(
      (m) => m.username.toLowerCase() === (username || "").toLowerCase()
    );

    if (user) {
      if (user.estado === "inactivo") {
        return res.status(403).json({ error: "Esta cuenta está inactiva." });
      }
      return res.json({
        token: `real-jwt-${user.id}-${Date.now()}`,
        id: user.id,
        username: user.username,
        nombre: user.nombre,
        rol: user.rol,
        email: user.email,
        estado: user.estado,
      });
    }

    return res.status(401).json({ error: "Credenciales inválidas. Intente usar los accesos rápidos Sandbox." });
  });

  // ============================================
  // PLANIFICACIÓN DE NUTRICIÓN Y NOTIFICACIONES
  // ============================================
  
  // Obtener plan nutricional de un cliente
  app.get("/api/nutrition/:clientId", (req, res) => {
    const { clientId } = req.params;
    let plan = nutritionPlans.find(p => p.clientId === clientId);
    if (!plan) {
      // Si no existe, creamos un plan base vacío o sugerido
      plan = {
        clientId,
        entrenadorNombre: "Esteban Trainer (ENTRENADOR)",
        fechaActualizado: new Date().toISOString(),
        metaCalorias: 2000,
        metaProteinas: 150,
        metaCarbohidratos: 200,
        metaGrasas: 70,
        comidas: []
      };
    }
    res.json(plan);
  });

  // Crear o actualizar un plan nutricional
  app.post("/api/nutrition", (req, res) => {
    const { clientId, entrenadorNombre, metaCalorias, metaProteinas, metaCarbohidratos, metaGrasas, comidas } = req.body;
    
    if (!clientId) {
      return res.status(400).json({ error: "Falta clientId para asignar nutrición." });
    }

    const idx = nutritionPlans.findIndex(p => p.clientId === clientId);
    const updatedPlan: NutritionPlan = {
      clientId,
      entrenadorNombre: entrenadorNombre || "Esteban Trainer (ENTRENADOR)",
      fechaActualizado: new Date().toISOString(),
      metaCalorias: Number(metaCalorias) || 2000,
      metaProteinas: Number(metaProteinas) || 150,
      metaCarbohidratos: Number(metaCarbohidratos) || 200,
      metaGrasas: Number(metaGrasas) || 70,
      comidas: comidas || []
    };

    if (idx !== -1) {
      nutritionPlans[idx] = updatedPlan;
    } else {
      nutritionPlans.push(updatedPlan);
    }

    // Opcionalmente agregar una notificación empática sobre la actualización al cliente
    const clientUser = members.find(m => m.id === clientId);
    const clientName = clientUser ? clientUser.nombre.split(' ')[0] : "Socio";
    const newNotif: UserNotification = {
      id: `not_${Date.now()}`,
      clientId,
      contenido: `Esteban te acaba de actualizar tu plan de alimentación. Meta diaria: ${updatedPlan.metaCalorias} kcal. ¡Es momento de disciplinar la cocina, ${clientName}!`,
      tipo: "success",
      leido: false,
      fechaCreacion: new Date().toISOString()
    };
    notifications.unshift(newNotif);

    res.json({ success: true, plan: updatedPlan });
  });

  // Obtener las notificaciones de un cliente
  app.get("/api/notifications/:clientId", (req, res) => {
    const { clientId } = req.params;
    const filtered = notifications.filter(n => n.clientId === clientId);
    res.json(filtered);
  });

  // Marcar una notificación como leída
  app.post("/api/notifications/read", (req, res) => {
    const { id } = req.body;
    const notif = notifications.find(n => n.id === id);
    if (notif) {
      notif.leido = true;
      return res.json({ success: true, notif });
    }
    res.status(404).json({ error: "Notificación no encontrada." });
  });

  // Limpiar todas las notificaciones de un cliente
  app.post("/api/notifications/clear", (req, res) => {
    const { clientId } = req.body;
    notifications.filter(n => n.clientId === clientId).forEach(n => {
      n.leido = true;
    });
    res.json({ success: true });
  });

  // Intelgencia de Negocio - Enviar Recordatorio de Reactivación a Socio con Churn Predictivo
  app.post("/api/reengagement-reminder", (req, res) => {
    const { clientId } = req.body;
    const client = members.find(m => m.id === clientId);
    if (!client) {
      return res.status(404).json({ error: "Socio no encontrado" });
    }
    
    // Crear una notificación para el cliente
    const nameOnly = client.nombre.split(' ')[0];
    const newNotif = {
      id: "not-rem-" + Date.now(),
      clientId,
      contenido: `¡Te extrañamos en Body Solid, ${nameOnly}! Tu disciplina es clave para cumplir tus objetivos de rendimiento. Esteban Trainer te diseñó nuevos ejercicios, ¡no dejes que tu racha caiga hoy!`,
      tipo: "warning" as const,
      leido: false,
      fechaCreacion: new Date().toISOString()
    };
    notifications.unshift(newNotif);
    res.json({ success: true, message: `Recordatorio de reactivación enviado con éxito a ${client.nombre} por correo y portal de socio.` });
  });

  // ============================================
  // PASARELA DE COBROS Y CONTROL FINANCIERO API
  // ============================================
  
  app.get("/api/invoices", (req, res) => {
    res.json(invoices);
  });

  app.get("/api/invoices/:clientId", (req, res) => {
    const { clientId } = req.params;
    const filtered = invoices.filter(inv => inv.clientId === clientId);
    res.json(filtered);
  });

  app.post("/api/subscriptions/renew", (req, res) => {
    const { clientId, plan, cardLast4 } = req.body;
    
    if (!clientId || !plan) {
      return res.status(400).json({ error: "Faltan parámetros obligatorios de renovación." });
    }

    const memberIndex = members.findIndex(m => m.id === clientId);
    if (memberIndex === -1) {
      return res.status(404).json({ error: "Socio no registrado." });
    }

    const member = members[memberIndex];
    let durationInDays = 30;
    let monto = 30;

    if (plan === "trimestral") {
      durationInDays = 90;
      monto = 80;
    } else if (plan === "anual") {
      durationInDays = 365;
      monto = 300;
    }

    // Extender el vencimiento
    let baseDate = Date.now();
    if (member.vencimientoMembresia && member.estado === "activo") {
      const currentExp = new Date(member.vencimientoMembresia).getTime();
      if (currentExp > baseDate) {
        baseDate = currentExp;
      }
    }

    const newExpiration = new Date(baseDate + durationInDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    // Actualizar el estado de la membresía del socio
    members[memberIndex] = {
      ...member,
      estado: "activo",
      vencimientoMembresia: newExpiration,
      planAsignado: plan
    };

    // Crear factura electrónica de Stripe
    const newInvoice: Invoice = {
      id: `FAC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      clientId,
      clientNombre: member.nombre,
      clientEmail: member.email,
      plan,
      monto,
      pasarela: "Stripe",
      transaccionId: `ch_stripe_ref_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      estado: "Aprobado",
      fecha: new Date().toISOString()
    };

    invoices.unshift(newInvoice);

    res.json({ success: true, member: members[memberIndex], invoice: newInvoice });
  });

  app.post("/api/invoices/manual", (req, res) => {
    const { clientId, plan, monto } = req.body;

    if (!clientId || !plan || !monto) {
      return res.status(400).json({ error: "Parámetros incompletos para registrar cobro manual." });
    }

    const memberIndex = members.findIndex(m => m.id === clientId);
    if (memberIndex === -1) {
      return res.status(404).json({ error: "Socio no registrado." });
    }

    const member = members[memberIndex];
    let durationInDays = 30;
    if (plan === "trimestral") durationInDays = 90;
    else if (plan === "anual") durationInDays = 365;

    let baseDate = Date.now();
    if (member.vencimientoMembresia && member.estado === "activo") {
      const currentExp = new Date(member.vencimientoMembresia).getTime();
      if (currentExp > baseDate) {
        baseDate = currentExp;
      }
    }

    const newExpiration = new Date(baseDate + durationInDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Actualizar el estado del socio en efectivo
    members[memberIndex] = {
      ...member,
      estado: "activo",
      vencimientoMembresia: newExpiration,
      planAsignado: plan
    };

    // Crear la factura manual
    const newInvoice: Invoice = {
      id: `FAC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      clientId,
      clientNombre: member.nombre,
      clientEmail: member.email,
      plan,
      monto: Number(monto),
      pasarela: "Efectivo",
      transaccionId: `BS_CASH_REC_${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      estado: "Aprobado",
      fecha: new Date().toISOString()
    };

    invoices.unshift(newInvoice);

    res.json({ success: true, member: members[memberIndex], invoice: newInvoice });
  });

  // 2. Members CRUD (ADMIN only, filtered in clients)
  app.get("/api/members", (req, res) => {
    res.json(members);
  });

  app.post("/api/members", (req, res) => {
    const { username, nombre, email, rol, estado, telefono, fechaNacimiento, planAsignado, vencimientoMembresia } = req.body;

    if (!username || !nombre || !email || !rol) {
      return res.status(400).json({ error: "Faltan campos obligatorios para registrar al miembro." });
    }

    const exists = members.some(m => m.username.toLowerCase() === username.toLowerCase() || m.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return res.status(400).json({ error: "El usuario o email ya se encuentra registrado." });
    }

    const newMember: Member = {
      id: String(members.length + 1 + Date.now()),
      username,
      nombre,
      email,
      rol,
      estado: estado || "activo",
      telefono: telefono || "",
      fechaNacimiento: fechaNacimiento || "1995-01-01",
      fechaIngreso: new Date().toISOString().split('T')[0],
      planAsignado: planAsignado || "mensual",
      vencimientoMembresia: vencimientoMembresia || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    };

    members.push(newMember);
    res.status(201).json(newMember);
  });

  app.put("/api/members/:id", (req, res) => {
    const { id } = req.params;
    const { nombre, email, rol, estado, telefono, fechaNacimiento, planAsignado, vencimientoMembresia } = req.body;

    const index = members.findIndex(m => m.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Miembro no encontrado." });
    }

    members[index] = {
      ...members[index],
      nombre: nombre || members[index].nombre,
      email: email || members[index].email,
      rol: rol || members[index].rol,
      estado: estado || members[index].estado,
      telefono: telefono || members[index].telefono,
      fechaNacimiento: fechaNacimiento || members[index].fechaNacimiento,
      planAsignado: planAsignado || members[index].planAsignado,
      vencimientoMembresia: vencimientoMembresia || members[index].vencimientoMembresia,
    };

    res.json(members[index]);
  });

  app.patch("/api/members/:id", (req, res) => {
    const { id } = req.params;
    const updates = req.body;

    const index = members.findIndex(m => m.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Miembro no encontrado." });
    }

    members[index] = {
      ...members[index],
      ...updates,
    };

    res.json(members[index]);
  });

  app.delete("/api/members/:id", (req, res) => {
    const { id } = req.params;
    const index = members.findIndex(m => m.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Miembro no encontrado." });
    }

    const memberToDelete = members[index];
    if (memberToDelete.username === "carlos_admin") {
      return res.status(400).json({ error: "No se puede eliminar la cuenta principal del Administrador Carlos." });
    }

    members.splice(index, 1);
    res.json({ success: true, message: "Miembro eliminado de la base de datos de Body Solid." });
  });

  // 3. Routines API
  app.get("/api/routines", (req, res) => {
    res.json(routines);
  });

  app.post("/api/routines", (req, res) => {
    const { clientId, titulo, ejercicios, instructor } = req.body;

    if (!clientId || !titulo || !ejercicios) {
      return res.status(400).json({ error: "Faltan campos para guardar la rutina." });
    }

    const client = members.find(m => m.id === clientId);
    if (!client) {
      return res.status(404).json({ error: "Cliente seleccionado no existe." });
    }

    const existingRoutineIndex = routines.findIndex(r => r.clientId === clientId);
    const newRoutine: Routine = {
      id: existingRoutineIndex !== -1 ? routines[existingRoutineIndex].id : String(routines.length + 1 + Date.now()),
      clientId,
      nombreClient: client.nombre,
      titulo,
      instructor: instructor || "Esteban Trainer (ENTRENADOR)",
      ejercicios,
      fechaModificado: new Date().toISOString().split('T')[0],
    };

    if (existingRoutineIndex !== -1) {
      routines[existingRoutineIndex] = newRoutine;
    } else {
      routines.push(newRoutine);
    }

    res.json(newRoutine);
  });

  // 4. Client Check-ins API
  app.get("/api/checkins", (req, res) => {
    res.json(checkins);
  });

  app.post("/api/checkins", (req, res) => {
    const { clientId } = req.body;
    if (!clientId) {
      return res.status(400).json({ error: "Identificador del de cliente requerido." });
    }

        const client = members.find(m => m.id === clientId);
    if (!client) {
      return res.status(404).json({ error: "Socio no registrado." });
    }

    // Comprobar vencimiento exacto contra fecha actual (TimeZone local o del servidor)
    const isExpired = client.vencimientoMembresia 
      ? new Date(client.vencimientoMembresia).getTime() < Date.now()
      : false;

    if (client.estado === "inactivo" || isExpired) {
      // Mutación automática de estado en la base de datos simulada en memoria
      if (isExpired && client.estado === "activo") {
        client.estado = "inactivo";
      }
      return res.status(403).json({ 
        error: "Acceso Denegado: Regularice su pago. Su membresía se encuentra vencida o inactiva en el sistema." 
      });
    }

    const newCheckin = {
      id: String(checkins.length + 1 + Date.now()),
      clientId,
      fecha: new Date().toISOString(),
      tipo: "Entrada",
    };

    checkins.unshift(newCheckin);
    res.json({ success: true, checkin: newCheckin, message: `Accesso autorizado para ${client.nombre}. ¡Buen entrenamiento en Body Solid!` });
  });

  // 5. Biometric Measures (Medidas Antropométricas) API
  app.get("/api/medidas", (req, res) => {
    const { clientId } = req.query;
    if (!clientId) {
      return res.json(measures);
    }
    const clientMeasures = measures.filter(m => m.clientId === String(clientId));
    res.json(clientMeasures.sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime()));
  });

  app.post("/api/medidas", (req, res) => {
    const { clientId, peso, porcentajeGrasa, porcentajeMusculo, brazo, cintura, pierna, imc, fecha } = req.body;

    if (!clientId || !peso || !porcentajeGrasa || !porcentajeMusculo || !brazo || !cintura || !pierna) {
      return res.status(400).json({ error: "Todos los campos antropométricos son requeridos." });
    }

    const calculatedImc = imc || Number((peso / (1.75 * 1.75)).toFixed(1)); // default height 1.75 if not specified
    const targetDate = fecha || new Date().toISOString().split('T')[0];

    // Check if entry for today already exists to avoid duplication
    const existingIndex = measures.findIndex(m => m.clientId === String(clientId) && m.fecha === targetDate);

    const newMeasure: BiometricMeasure = {
      id: existingIndex !== -1 ? measures[existingIndex].id : String(measures.length + 1 + Date.now()),
      clientId: String(clientId),
      fecha: targetDate,
      peso: Number(peso),
      porcentajeGrasa: Number(porcentajeGrasa),
      porcentajeMusculo: Number(porcentajeMusculo),
      brazo: Number(brazo),
      cintura: Number(cintura),
      pierna: Number(pierna),
      imc: Number(calculatedImc)
    };

    if (existingIndex !== -1) {
      measures[existingIndex] = newMeasure;
    } else {
      measures.push(newMeasure);
    }

    res.status(201).json(newMeasure);
  });

  // 6. Workout History (Historial de Entrenamiento) API
  app.get("/api/historial", (req, res) => {
    const { clientId } = req.query;
    if (!clientId) {
      return res.json(workoutHistory);
    }
    const clientHistory = workoutHistory.filter(h => h.clientId === String(clientId));
    res.json(clientHistory.sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime()));
  });

  app.post("/api/historial", (req, res) => {
    const { clientId, ejercicio, pesoLevantado, seriesCompletadas, repeticionesCompletadas, rpe, notas, fecha } = req.body;

    if (!clientId || !ejercicio || !pesoLevantado) {
      return res.status(400).json({ error: "Faltan datos de ejercicio, cliente o peso levantado." });
    }

    const newHistory: WorkoutHistory = {
      id: String(workoutHistory.length + 1 + Date.now()),
      clientId: String(clientId),
      fecha: fecha || new Date().toISOString().split('T')[0],
      ejercicio,
      pesoLevantado: Number(pesoLevantado),
      seriesCompletadas: Number(seriesCompletadas || 4),
      repeticionesCompletadas: String(repeticionesCompletadas || "10"),
      rpe: rpe || "RPE 8",
      notas: notas || ""
    };

    workoutHistory.push(newHistory);
    res.status(201).json(newHistory);
  });


  // Vite development integration or static serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
