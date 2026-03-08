"use client";

import { useEffect } from "react";
import { seedExercises } from "@/lib/db";

export function DBInitializer() {
  useEffect(() => {
    seedExercises().catch(console.error);
  }, []);

  return null;
}
