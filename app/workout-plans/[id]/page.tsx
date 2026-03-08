"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db, type WorkoutPlan, type PlanExercise, type Exercise } from "@/lib/db";
import { useLiveQuery } from "dexie-react-hooks";
import { toast } from "sonner";
import { Plus, Trash2, Search, PlayCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const MUSCLE_GROUPS = ["All", "Chest", "Back", "Shoulders", "Arms", "Legs", "Core", "Cardio"];

export default function PlanDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const planId = Number(params.id);

  const plan = useLiveQuery(() => db.workoutPlans.get(planId), [planId]);
  const [name, setName] = useState("");
  const [exercises, setExercises] = useState<PlanExercise[]>([]);
  const [search, setSearch] = useState("");
  const [muscleFilter, setMuscleFilter] = useState("All");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const allExercises = useLiveQuery(() => db.exercises.orderBy("name").toArray());

  useEffect(() => {
    if (plan) {
      setName(plan.name);
      setExercises(plan.exercises);
    }
  }, [plan]);

  const filtered = allExercises?.filter((e) => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchMuscle = muscleFilter === "All" || e.muscleGroup === muscleFilter;
    return matchSearch && matchMuscle;
  });

  function addExercise(ex: Exercise) {
    if (exercises.find((e) => e.exerciseId === ex.id)) {
      toast.error("Already added");
      return;
    }
    setExercises((prev) => [
      ...prev,
      { exerciseId: ex.id!, exerciseName: ex.name, sets: 3, reps: 10, weight: 0, restSeconds: 60 },
    ]);
    setDialogOpen(false);
  }

  function removeExercise(idx: number) {
    setExercises((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateExercise(idx: number, field: keyof PlanExercise, value: number | string) {
    setExercises((prev) =>
      prev.map((e, i) => (i === idx ? { ...e, [field]: value } : e))
    );
  }

  async function save() {
    if (!name.trim()) { toast.error("Plan name required"); return; }
    setSaving(true);
    await db.workoutPlans.update(planId, { name: name.trim(), exercises });
    toast.success("Plan saved");
    setSaving(false);
  }

  if (!plan) return <div className="p-4 text-muted-foreground">Loading...</div>;

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3 pt-4">
        <Button variant="ghost" size="icon" asChild className="h-9 w-9">
          <Link href="/workout-plans"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <h1 className="text-2xl font-bold flex-1">Edit Plan</h1>
        <Button asChild variant="outline" size="sm">
          <Link href={`/workout/start?planId=${planId}`}>
            <PlayCircle className="h-4 w-4 mr-1 text-primary" />
            Start
          </Link>
        </Button>
      </div>

      <div>
        <Label htmlFor="name">Plan Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Exercises ({exercises.length})</h2>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm max-h-[80vh] flex flex-col">
              <DialogHeader><DialogTitle>Add Exercise</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {MUSCLE_GROUPS.map((g) => (
                    <button key={g} onClick={() => setMuscleFilter(g)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                        muscleFilter === g ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground"
                      }`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto space-y-1 mt-2">
                {filtered?.map((ex) => (
                  <button key={ex.id} onClick={() => addExercise(ex)}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-accent transition-colors">
                    <p className="font-medium text-sm">{ex.name}</p>
                    <p className="text-xs text-muted-foreground">{ex.muscleGroup} · {ex.category}</p>
                  </button>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {exercises.map((ex, idx) => (
          <Card key={idx}>
            <CardContent className="pt-3 pb-3 px-4">
              <div className="flex items-start justify-between mb-3">
                <p className="font-medium">{ex.exerciseName}</p>
                <Button variant="ghost" size="icon" className="h-7 w-7 -mr-1" onClick={() => removeExercise(idx)}>
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {([
                  { label: "Sets", field: "sets" },
                  { label: "Reps", field: "reps" },
                  { label: "Weight", field: "weight" },
                  { label: "Rest(s)", field: "restSeconds" },
                ] as { label: string; field: keyof PlanExercise }[]).map(({ label, field }) => (
                  <div key={field}>
                    <p className="text-xs text-muted-foreground mb-1">{label}</p>
                    <Input type="number" value={ex[field] as number ?? 0}
                      onChange={(e) => updateExercise(idx, field, Number(e.target.value))}
                      className="h-9 text-center px-1" min={0} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button className="w-full" size="lg" onClick={save} disabled={saving}>
        {saving ? "Saving..." : "Save Changes"}
      </Button>
    </div>
  );
}
