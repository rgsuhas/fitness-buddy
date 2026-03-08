"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const MUSCLE_GROUPS = ["All", "Chest", "Back", "Shoulders", "Arms", "Legs", "Core", "Cardio"];

const categoryColors: Record<string, string> = {
  strength: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  bodyweight: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  cardio: "bg-red-500/10 text-red-400 border-red-500/20",
  flexibility: "bg-purple-500/10 text-purple-400 border-purple-500/20",
};

export default function ExercisesPage() {
  const [search, setSearch] = useState("");
  const [muscleFilter, setMuscleFilter] = useState("All");

  const exercises = useLiveQuery(
    () => db.exercises.orderBy("name").toArray(),
    []
  );

  const filtered = exercises?.filter((e) => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchMuscle = muscleFilter === "All" || e.muscleGroup === muscleFilter;
    return matchSearch && matchMuscle;
  });

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold pt-4">Exercise Library</h1>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search exercises..."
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
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              muscleFilter === g
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">{filtered?.length ?? 0} exercises</p>

      <div className="space-y-2">
        {filtered?.map((ex) => (
          <Card key={ex.id}>
            <CardContent className="flex items-center justify-between py-3 px-4">
              <div>
                <p className="font-medium">{ex.name}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{ex.muscleGroup}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${categoryColors[ex.category] ?? ""}`}>
                {ex.category}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
