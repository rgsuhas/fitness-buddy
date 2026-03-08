"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { db, type WorkoutPlan, type LoggedExercise, type LoggedSet } from "@/lib/db";
import { useLiveQuery } from "dexie-react-hooks";
import { toast } from "sonner";
import { CheckCircle2, Circle, ChevronDown, ChevronUp, Timer, X, Dumbbell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface ActiveSet extends LoggedSet {
  restRemaining?: number;
}

interface ActiveExercise {
  exerciseId: number;
  exerciseName: string;
  sets: ActiveSet[];
  restSeconds: number;
}

function WorkoutStartInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId") ? Number(searchParams.get("planId")) : undefined;

  const plans = useLiveQuery(() => db.workoutPlans.toArray());
  const [selectedPlanId, setSelectedPlanId] = useState<number | undefined>(planId);
  const [started, setStarted] = useState(false);
  const [activeExercises, setActiveExercises] = useState<ActiveExercise[]>([]);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [restTimer, setRestTimer] = useState<{ exerciseIdx: number; setIdx: number; remaining: number } | null>(null);
  const [finishOpen, setFinishOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const restRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Elapsed timer
  useEffect(() => {
    if (started) {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [started]);

  // Rest countdown
  useEffect(() => {
    if (restTimer) {
      restRef.current = setInterval(() => {
        setRestTimer((prev) => {
          if (!prev || prev.remaining <= 1) {
            clearInterval(restRef.current!);
            toast.success("Rest done! Next set.");
            return null;
          }
          return { ...prev, remaining: prev.remaining - 1 };
        });
      }, 1000);
    }
    return () => { if (restRef.current) clearInterval(restRef.current!); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restTimer?.exerciseIdx, restTimer?.setIdx]);

  function startWorkout() {
    const plan = plans?.find((p) => p.id === selectedPlanId);
    if (plan) {
      const exercises: ActiveExercise[] = plan.exercises.map((pe) => ({
        exerciseId: pe.exerciseId,
        exerciseName: pe.exerciseName,
        restSeconds: pe.restSeconds,
        sets: Array.from({ length: pe.sets }, (_, i) => ({
          setNumber: i + 1,
          reps: pe.reps,
          weight: pe.weight ?? 0,
          completed: false,
        })),
      }));
      setActiveExercises(exercises);
    } else {
      // Empty workout
      setActiveExercises([]);
    }
    setStartTime(new Date());
    setStarted(true);
  }

  function toggleSet(exIdx: number, setIdx: number) {
    setActiveExercises((prev) =>
      prev.map((ex, i) =>
        i === exIdx
          ? {
              ...ex,
              sets: ex.sets.map((s, j) => {
                if (j === setIdx) {
                  const nowCompleted = !s.completed;
                  if (nowCompleted) {
                    // Start rest timer
                    setRestTimer({ exerciseIdx: exIdx, setIdx, remaining: ex.restSeconds });
                  }
                  return { ...s, completed: nowCompleted };
                }
                return s;
              }),
            }
          : ex
      )
    );
  }

  function updateSet(exIdx: number, setIdx: number, field: "reps" | "weight", value: number) {
    setActiveExercises((prev) =>
      prev.map((ex, i) =>
        i === exIdx
          ? { ...ex, sets: ex.sets.map((s, j) => (j === setIdx ? { ...s, [field]: value } : s)) }
          : ex
      )
    );
  }

  async function finishWorkout() {
    if (!startTime) return;
    setSaving(true);
    const durationMinutes = Math.round(elapsed / 60) || 1;
    const plan = plans?.find((p) => p.id === selectedPlanId);

    const loggedExercises: LoggedExercise[] = activeExercises.map((ex) => ({
      exerciseId: ex.exerciseId,
      exerciseName: ex.exerciseName,
      sets: ex.sets.filter((s) => s.completed).map(({ restRemaining: _, ...s }) => s),
    })).filter((ex) => ex.sets.length > 0);

    await db.workoutLogs.add({
      planId: selectedPlanId,
      planName: plan?.name,
      date: startTime,
      durationMinutes,
      exercises: loggedExercises,
    });

    toast.success(`Workout saved! ${durationMinutes}m`);
    router.push("/");
  }

  if (!started) {
    return (
      <div className="p-4 max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold pt-4">Start Workout</h1>
        <div>
          <p className="text-sm text-muted-foreground mb-2">Choose a plan (optional)</p>
          <Select value={selectedPlanId?.toString() ?? "empty"} onValueChange={(v) => setSelectedPlanId(v === "empty" ? undefined : Number(v))}>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="No plan — empty workout" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="empty">No plan — empty workout</SelectItem>
              {plans?.map((p) => (
                <SelectItem key={p.id} value={p.id!.toString()}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="w-full h-14 text-base font-semibold" onClick={startWorkout}>
          Start Now
        </Button>
      </div>
    );
  }

  const completedSets = activeExercises.reduce((acc, ex) => acc + ex.sets.filter((s) => s.completed).length, 0);
  const totalSets = activeExercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const elapsedStr = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-4">
      {/* Header bar */}
      <div className="flex items-center justify-between pt-4">
        <div>
          <h1 className="font-bold text-lg">{plans?.find((p) => p.id === selectedPlanId)?.name ?? "Quick Workout"}</h1>
          <p className="text-sm text-muted-foreground">{completedSets}/{totalSets} sets · {elapsedStr}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setFinishOpen(true)} className="text-primary border-primary">
          Finish
        </Button>
      </div>

      {/* Rest timer */}
      {restTimer && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="flex items-center justify-between py-3 px-4">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Rest timer</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold text-primary">{restTimer.remaining}s</span>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setRestTimer(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Exercises */}
      {activeExercises.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Dumbbell className="h-10 w-10 mx-auto mb-2 opacity-20" />
          <p>Empty workout. Just finish when done.</p>
        </div>
      )}

      {activeExercises.map((ex, exIdx) => (
        <Card key={exIdx}>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-base font-semibold">{ex.exerciseName}</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {/* Column headers */}
            <div className="grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 text-xs text-muted-foreground mb-1 px-1">
              <span>Set</span>
              <span className="text-center">Reps</span>
              <span className="text-center">Weight</span>
              <span></span>
            </div>
            {ex.sets.map((set, setIdx) => (
              <div
                key={setIdx}
                className={cn(
                  "grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 items-center",
                  set.completed && "opacity-60"
                )}
              >
                <span className="text-sm font-medium text-muted-foreground text-center">{set.setNumber}</span>
                <Input
                  type="number"
                  value={set.reps}
                  onChange={(e) => updateSet(exIdx, setIdx, "reps", Number(e.target.value))}
                  className="h-10 text-center text-base font-semibold px-1"
                  min={0}
                />
                <Input
                  type="number"
                  value={set.weight}
                  onChange={(e) => updateSet(exIdx, setIdx, "weight", Number(e.target.value))}
                  className="h-10 text-center text-base font-semibold px-1"
                  min={0}
                  step={0.5}
                />
                <button
                  onClick={() => toggleSet(exIdx, setIdx)}
                  className={cn(
                    "flex items-center justify-center h-10 w-8 rounded transition-colors",
                    set.completed ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {set.completed ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <div className="h-4" />

      {/* Finish dialog */}
      <Dialog open={finishOpen} onOpenChange={setFinishOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Finish Workout?</DialogTitle>
            <DialogDescription>
              {elapsedStr} · {completedSets} sets completed
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setFinishOpen(false)}>Keep Going</Button>
            <Button onClick={finishWorkout} disabled={saving}>
              {saving ? "Saving..." : "Save & Finish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function WorkoutStartPage() {
  return (
    <Suspense fallback={<div className="p-4 text-muted-foreground">Loading...</div>}>
      <WorkoutStartInner />
    </Suspense>
  );
}
