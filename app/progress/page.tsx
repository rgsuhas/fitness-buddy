"use client";

import { useState, useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { format, startOfWeek, addDays, subWeeks, isAfter } from "date-fns";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ProgressPage() {
  const [selectedExercise, setSelectedExercise] = useState<string>("");

  const logs = useLiveQuery(() => db.workoutLogs.orderBy("date").toArray());
  const exercises = useLiveQuery(() => db.exercises.orderBy("name").toArray());

  const exercisesInLogs = useMemo(() => {
    if (!logs) return [];
    const names = new Set<string>();
    logs.forEach((l) => l.exercises.forEach((e) => names.add(e.exerciseName)));
    return [...names].sort();
  }, [logs]);

  // Weight over time for selected exercise
  const weightData = useMemo(() => {
    if (!logs || !selectedExercise) return [];
    return logs
      .filter((l) => l.exercises.some((e) => e.exerciseName === selectedExercise))
      .map((l) => {
        const ex = l.exercises.find((e) => e.exerciseName === selectedExercise)!;
        const maxWeight = Math.max(...ex.sets.map((s) => s.weight));
        return { date: format(new Date(l.date), "MMM d"), weight: maxWeight };
      });
  }, [logs, selectedExercise]);

  // Weekly frequency for last 8 weeks
  const weeklyData = useMemo(() => {
    if (!logs) return [];
    const result = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = startOfWeek(subWeeks(new Date(), i));
      const weekEnd = addDays(weekStart, 7);
      const count = logs.filter((l) => {
        const d = new Date(l.date);
        return isAfter(d, weekStart) && !isAfter(d, weekEnd);
      }).length;
      result.push({ week: format(weekStart, "MMM d"), workouts: count });
    }
    return result;
  }, [logs]);

  const totalWorkouts = logs?.length ?? 0;
  const totalSets = useMemo(
    () => logs?.reduce((acc, l) => acc + l.exercises.reduce((a, e) => a + e.sets.length, 0), 0) ?? 0,
    [logs]
  );

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold pt-4">Progress</h1>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-3xl font-bold text-primary">{totalWorkouts}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Workouts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-3xl font-bold text-primary">{totalSets}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Total Sets</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-3xl font-bold text-primary">
              {logs?.reduce((acc, l) => acc + l.durationMinutes, 0) ?? 0}m
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">Minutes</p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly frequency */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Weekly Frequency</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="week" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
              />
              <Bar dataKey="workouts" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Exercise progress */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Exercise Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Select value={selectedExercise} onValueChange={setSelectedExercise}>
            <SelectTrigger>
              <SelectValue placeholder="Select an exercise" />
            </SelectTrigger>
            <SelectContent>
              {exercisesInLogs.map((name) => (
                <SelectItem key={name} value={name}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedExercise && weightData.length > 0 && (
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={weightData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                />
                <Line type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}

          {selectedExercise && weightData.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">No data for this exercise yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
