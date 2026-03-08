import Dexie, { type Table } from "dexie";

export interface Exercise {
  id?: number;
  name: string;
  muscleGroup: string;
  category: "strength" | "cardio" | "bodyweight" | "flexibility";
  instructions?: string;
}

export interface WorkoutPlan {
  id?: number;
  name: string;
  description?: string;
  createdAt: Date;
  exercises: PlanExercise[];
}

export interface PlanExercise {
  exerciseId: number;
  exerciseName: string;
  sets: number;
  reps: number;
  weight?: number;
  restSeconds: number;
  notes?: string;
}

export interface WorkoutLog {
  id?: number;
  planId?: number;
  planName?: string;
  date: Date;
  durationMinutes: number;
  notes?: string;
  exercises: LoggedExercise[];
}

export interface LoggedExercise {
  exerciseId: number;
  exerciseName: string;
  sets: LoggedSet[];
}

export interface LoggedSet {
  setNumber: number;
  reps: number;
  weight: number;
  completed: boolean;
}

export interface UserSettings {
  id?: number;
  weightUnit: "kg" | "lbs";
  theme: "dark" | "light" | "system";
  name?: string;
}

export class FitnessDB extends Dexie {
  exercises!: Table<Exercise>;
  workoutPlans!: Table<WorkoutPlan>;
  workoutLogs!: Table<WorkoutLog>;
  settings!: Table<UserSettings>;

  constructor() {
    super("FitnessDB");
    this.version(1).stores({
      exercises: "++id, name, muscleGroup, category",
      workoutPlans: "++id, name, createdAt",
      workoutLogs: "++id, planId, date",
      settings: "++id",
    });
  }
}

export const db = new FitnessDB();

export async function seedExercises() {
  const count = await db.exercises.count();
  if (count > 0) return;

  await db.exercises.bulkAdd([
    // CHEST
    { name: "Bench Press", muscleGroup: "Chest", category: "strength" },
    { name: "Incline Bench Press", muscleGroup: "Chest", category: "strength" },
    { name: "Decline Bench Press", muscleGroup: "Chest", category: "strength" },
    { name: "Dumbbell Flyes", muscleGroup: "Chest", category: "strength" },
    { name: "Cable Crossover", muscleGroup: "Chest", category: "strength" },
    { name: "Push-Up", muscleGroup: "Chest", category: "bodyweight" },
    { name: "Dip", muscleGroup: "Chest", category: "bodyweight" },
    // BACK
    { name: "Deadlift", muscleGroup: "Back", category: "strength" },
    { name: "Pull-Up", muscleGroup: "Back", category: "bodyweight" },
    { name: "Barbell Row", muscleGroup: "Back", category: "strength" },
    { name: "Dumbbell Row", muscleGroup: "Back", category: "strength" },
    { name: "Lat Pulldown", muscleGroup: "Back", category: "strength" },
    { name: "Seated Cable Row", muscleGroup: "Back", category: "strength" },
    { name: "T-Bar Row", muscleGroup: "Back", category: "strength" },
    { name: "Face Pull", muscleGroup: "Back", category: "strength" },
    // SHOULDERS
    { name: "Overhead Press", muscleGroup: "Shoulders", category: "strength" },
    { name: "Dumbbell Shoulder Press", muscleGroup: "Shoulders", category: "strength" },
    { name: "Lateral Raise", muscleGroup: "Shoulders", category: "strength" },
    { name: "Front Raise", muscleGroup: "Shoulders", category: "strength" },
    { name: "Rear Delt Fly", muscleGroup: "Shoulders", category: "strength" },
    { name: "Arnold Press", muscleGroup: "Shoulders", category: "strength" },
    // LEGS
    { name: "Squat", muscleGroup: "Legs", category: "strength" },
    { name: "Romanian Deadlift", muscleGroup: "Legs", category: "strength" },
    { name: "Leg Press", muscleGroup: "Legs", category: "strength" },
    { name: "Lunges", muscleGroup: "Legs", category: "bodyweight" },
    { name: "Leg Curl", muscleGroup: "Legs", category: "strength" },
    { name: "Leg Extension", muscleGroup: "Legs", category: "strength" },
    { name: "Calf Raise", muscleGroup: "Legs", category: "strength" },
    { name: "Hack Squat", muscleGroup: "Legs", category: "strength" },
    { name: "Bulgarian Split Squat", muscleGroup: "Legs", category: "bodyweight" },
    // ARMS
    { name: "Barbell Curl", muscleGroup: "Arms", category: "strength" },
    { name: "Dumbbell Curl", muscleGroup: "Arms", category: "strength" },
    { name: "Hammer Curl", muscleGroup: "Arms", category: "strength" },
    { name: "Preacher Curl", muscleGroup: "Arms", category: "strength" },
    { name: "Tricep Pushdown", muscleGroup: "Arms", category: "strength" },
    { name: "Skull Crusher", muscleGroup: "Arms", category: "strength" },
    { name: "Overhead Tricep Extension", muscleGroup: "Arms", category: "strength" },
    { name: "Diamond Push-Up", muscleGroup: "Arms", category: "bodyweight" },
    // CORE
    { name: "Plank", muscleGroup: "Core", category: "bodyweight" },
    { name: "Crunch", muscleGroup: "Core", category: "bodyweight" },
    { name: "Russian Twist", muscleGroup: "Core", category: "bodyweight" },
    { name: "Leg Raise", muscleGroup: "Core", category: "bodyweight" },
    { name: "Ab Wheel Rollout", muscleGroup: "Core", category: "strength" },
    { name: "Cable Crunch", muscleGroup: "Core", category: "strength" },
    { name: "Mountain Climber", muscleGroup: "Core", category: "bodyweight" },
    // CARDIO
    { name: "Running", muscleGroup: "Cardio", category: "cardio" },
    { name: "Cycling", muscleGroup: "Cardio", category: "cardio" },
    { name: "Jump Rope", muscleGroup: "Cardio", category: "cardio" },
    { name: "Rowing", muscleGroup: "Cardio", category: "cardio" },
    { name: "Elliptical", muscleGroup: "Cardio", category: "cardio" },
    { name: "Stair Climber", muscleGroup: "Cardio", category: "cardio" },
    { name: "Burpee", muscleGroup: "Cardio", category: "bodyweight" },
    { name: "Box Jump", muscleGroup: "Cardio", category: "bodyweight" },
  ]);
}
