"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db, type WorkoutPlan } from "@/lib/db";
import Link from "next/link";
import { Plus, Dumbbell, MoreVertical, Trash2, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { format } from "date-fns";

export default function WorkoutPlansPage() {
  const plans = useLiveQuery(() => db.workoutPlans.orderBy("createdAt").reverse().toArray());

  async function deletePlan(id: number) {
    await db.workoutPlans.delete(id);
    toast.success("Plan deleted");
  }

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between pt-4">
        <h1 className="text-2xl font-bold">Workout Plans</h1>
        <Button asChild size="sm">
          <Link href="/workout-plans/new">
            <Plus className="h-4 w-4 mr-1" />
            New
          </Link>
        </Button>
      </div>

      {plans?.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Dumbbell className="h-12 w-12 mx-auto mb-3 opacity-20" />
          <p className="font-medium">No plans yet</p>
          <p className="text-sm mt-1">Create your first workout plan</p>
          <Button asChild className="mt-4">
            <Link href="/workout-plans/new">Create Plan</Link>
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {plans?.map((plan) => (
          <PlanCard key={plan.id} plan={plan} onDelete={() => deletePlan(plan.id!)} />
        ))}
      </div>
    </div>
  );
}

function PlanCard({ plan, onDelete }: { plan: WorkoutPlan; onDelete: () => void }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between py-4 px-4">
        <Link href={`/workout-plans/${plan.id}`} className="flex-1 min-w-0">
          <p className="font-semibold truncate">{plan.name}</p>
          <p className="text-sm text-muted-foreground mt-0.5">
            {plan.exercises.length} exercises · Created {format(new Date(plan.createdAt), "MMM d, yyyy")}
          </p>
        </Link>
        <div className="flex items-center gap-1 ml-2 shrink-0">
          <Button asChild variant="ghost" size="icon" className="h-9 w-9">
            <Link href={`/workout/start?planId=${plan.id}`}>
              <PlayCircle className="h-5 w-5 text-primary" />
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/workout-plans/${plan.id}`}>Edit Plan</Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={onDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}
