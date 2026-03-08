"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { db, type Exercise, type PlanExercise } from "@/lib/db";
import { useLiveQuery } from "dexie-react-hooks";
import { toast } from "sonner";
import { Plus, Trash2, Search } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";

const MUSCLE_GROUPS = ["All", "Chest", "Back", "Shoulders", "Arms", "Legs", "Core", "Cardio"];

export default function NewPlanPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [exercises, setExercises] = useState<PlanExercise[]>([]);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [muscleFilter, setMuscleFilter] = useState("All");
  const [dialogOpen, setDialogOpen] = useState(false);

  const allExercises = useLiveQuery(() => db.exercises.orderBy("name").toArray());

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
      {
        exerciseId: ex.id!,
        exerciseName: ex.name,
        sets: 3,
        reps: 10,
        weight: 0,
        restSeconds: 60,
      },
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
    await db.workoutPlans.add({
      name: name.trim(),
      description: description.trim() || undefined,
      createdAt: new Date(),
      exercises,
    });
    toast.success("Plan created");
    router.push("/workout-plans");
  }

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold pt-4">New Plan</h1>

      <div className="space-y-3">
        <div>
          <Label htmlFor="name">Plan Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Push Day"
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="desc">Description (optional)</Label>
          <Input
            id="desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Chest, shoulders, triceps"
            className="mt-1.5"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Exercises ({exercises.length})</h2>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-1" />
                Add Exercise
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm max-h-[80vh] flex flex-col">
              <DialogHeader>
                <DialogTitle>Add Exercise</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {MUSCLE_GROUPS.map((g) => (
                    <button
                      key={g}
                      onClick={() => setMuscleFilter(g)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                        muscleFilter === g
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto space-y-1 mt-2">
                {filtered?.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => addExercise(ex)}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-accent transition-colors"
                  >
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
                {[
                  { label: "Sets", field: "sets" as const },
                  { label: "Reps", field: "reps" as const },
                  { label: "Weight", field: "weight" as const },
                  { label: "Rest(s)", field: "restSeconds" as const },
                ].map(({ label, field }) => (
                  <div key={field}>
                    <p className="text-xs text-muted-foreground mb-1">{label}</p>
                    <Input
                      type="number"
                      value={ex[field] ?? 0}
                      onChange={(e) => updateExercise(idx, field, Number(e.target.value))}
                      className="h-9 text-center px-1"
                      min={0}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button className="w-full" size="lg" onClick={save} disabled={saving}>
        {saving ? "Saving..." : "Save Plan"}
      </Button>
    </div>
  );
}
