"use client";

import { useParams, useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const categoryColors: Record<string, string> = {
  strength: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  bodyweight: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  cardio: "bg-red-500/10 text-red-400 border-red-500/20",
  flexibility: "bg-purple-500/10 text-purple-400 border-purple-500/20",
};

export default function ExerciseDetailPage() {
  const params = useParams();
  const id = Number(params.id);

  const exercise = useLiveQuery(() => db.exercises.get(id), [id]);

  if (!exercise) {
    return (
      <div className="p-4 text-muted-foreground">
        <Link href="/exercises" className="flex items-center gap-2 text-sm mb-4">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        Exercise not found
      </div>
    );
  }

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3 pt-4">
        <Button variant="ghost" size="icon" asChild className="h-9 w-9">
          <Link href="/exercises"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <h1 className="text-2xl font-bold flex-1">{exercise.name}</h1>
      </div>

      <Card>
        <CardContent className="pt-4 pb-4 space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Muscle group:</span>
            <span className="font-medium">{exercise.muscleGroup}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Category:</span>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${categoryColors[exercise.category] ?? ""}`}>
              {exercise.category}
            </span>
          </div>
          {exercise.instructions && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Instructions:</p>
              <p className="text-sm">{exercise.instructions}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
