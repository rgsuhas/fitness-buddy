"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { format, startOfWeek, isAfter, subDays } from "date-fns";
import Link from "next/link";
import { PlayCircle, Calendar, Flame, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  const logs = useLiveQuery(() => db.workoutLogs.orderBy("date").reverse().limit(10).toArray());
  const settings = useLiveQuery(() => db.settings.toArray());

  const name = settings?.[0]?.name;
  const greeting = getGreeting();
  const day = format(new Date(), "EEEE, MMMM d");

  const weekStart = startOfWeek(new Date());
  const thisWeekLogs = logs?.filter((l) => isAfter(new Date(l.date), weekStart)) ?? [];
  const recentLogs = logs?.slice(0, 3) ?? [];
  const lastWorkout = logs?.[0];
  const streak = calcStreak(logs ?? []);

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="pt-4">
        <p className="text-muted-foreground text-sm">{day}</p>
        <h1 className="text-2xl font-bold mt-0.5">
          {greeting}{name ? `, ${name}` : ""}
        </h1>
      </div>

      {/* Quick action */}
      <Button asChild size="lg" className="w-full h-14 text-base font-semibold">
        <Link href="/workout/start">
          <PlayCircle className="mr-2 h-5 w-5" />
          Start Workout
        </Link>
      </Button>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-3xl font-bold text-primary">{thisWeekLogs.length}</p>
            <p className="text-xs text-muted-foreground mt-0.5">This week</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-3xl font-bold text-primary">{streak}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Day streak</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-3xl font-bold text-primary">{logs?.length ?? 0}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Total logs</p>
          </CardContent>
        </Card>
      </div>

      {/* Last workout */}
      {lastWorkout && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Last Workout</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="font-semibold">{lastWorkout.planName ?? "Quick Workout"}</p>
              <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {format(new Date(lastWorkout.date), "MMM d")}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {lastWorkout.durationMinutes}m
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5" />
                  {lastWorkout.exercises.length} exercises
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent activity */}
      {recentLogs.length > 0 && (
        <div>
          <h2 className="font-semibold mb-3">Recent Activity</h2>
          <div className="space-y-2">
            {recentLogs.map((log) => (
              <Card key={log.id}>
                <CardContent className="flex items-center justify-between py-3 px-4">
                  <div>
                    <p className="font-medium">{log.planName ?? "Quick Workout"}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {format(new Date(log.date), "EEE, MMM d")} · {log.durationMinutes}m · {log.exercises.length} exercises
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {recentLogs.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Dumbbell className="h-12 w-12 mx-auto mb-3 opacity-20" />
          <p className="font-medium">No workouts yet</p>
          <p className="text-sm mt-1">Hit Start Workout to log your first session</p>
        </div>
      )}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function calcStreak(logs: { date: Date | string }[]): number {
  if (!logs.length) return 0;
  const dates = [...new Set(logs.map((l) => format(new Date(l.date), "yyyy-MM-dd")))].sort().reverse();
  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  for (const d of dates) {
    const logDate = new Date(d);
    const diff = Math.round((cursor.getTime() - logDate.getTime()) / 86400000);
    if (diff > 1) break;
    streak++;
    cursor = logDate;
  }
  return streak;
}

// Fix missing import
function Dumbbell({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" />
    </svg>
  );
}
