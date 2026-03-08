"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const schema = z.object({
  age: z.coerce.number().min(10).max(120),
  gender: z.enum(["male", "female"]),
  height: z.coerce.number().min(50).max(300),
  weight: z.coerce.number().min(20).max(500),
  activity: z.enum(["sedentary", "light", "moderate", "active", "very_active"]),
  goal: z.enum(["cut", "maintain", "bulk"]),
  unit: z.enum(["metric", "imperial"]),
});

type FormData = z.infer<typeof schema>;

const activityMultipliers = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const goalCalorieAdjust = { cut: -500, maintain: 0, bulk: 300 };
const goalProteinRatio = { cut: 0.4, maintain: 0.3, bulk: 0.3 };
const goalCarbRatio = { cut: 0.3, maintain: 0.45, bulk: 0.5 };

export default function NutritionPage() {
  const [result, setResult] = useState<null | { bmr: number; tdee: number; calories: number; protein: number; carbs: number; fat: number }>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { gender: "male", activity: "moderate", goal: "maintain", unit: "metric" },
  });

  const unit = watch("unit");

  function calculate(data: FormData) {
    let weightKg = data.weight;
    let heightCm = data.height;

    if (data.unit === "imperial") {
      weightKg = data.weight * 0.453592;
      heightCm = data.height * 2.54;
    }

    const bmr =
      data.gender === "male"
        ? 10 * weightKg + 6.25 * heightCm - 5 * data.age + 5
        : 10 * weightKg + 6.25 * heightCm - 5 * data.age - 161;

    const tdee = bmr * activityMultipliers[data.activity];
    const calories = Math.round(tdee + goalCalorieAdjust[data.goal]);

    const protein = Math.round((calories * goalProteinRatio[data.goal]) / 4);
    const carbs = Math.round((calories * goalCarbRatio[data.goal]) / 4);
    const fat = Math.round((calories * (1 - goalProteinRatio[data.goal] - goalCarbRatio[data.goal])) / 9);

    setResult({ bmr: Math.round(bmr), tdee: Math.round(tdee), calories, protein, carbs, fat });
  }

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold pt-4">Macro Calculator</h1>
      <p className="text-sm text-muted-foreground">Mifflin-St Jeor formula. All calculations stay on your device.</p>

      <form onSubmit={handleSubmit(calculate)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Units</Label>
            <Select defaultValue="metric" onValueChange={(v) => setValue("unit", v as "metric" | "imperial")}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="metric">Metric (kg/cm)</SelectItem>
                <SelectItem value="imperial">Imperial (lbs/in)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Gender</Label>
            <Select defaultValue="male" onValueChange={(v) => setValue("gender", v as "male" | "female")}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label htmlFor="age">Age</Label>
            <Input id="age" type="number" {...register("age")} className="mt-1.5" placeholder="25" />
            {errors.age && <p className="text-xs text-destructive mt-1">{errors.age.message}</p>}
          </div>
          <div>
            <Label htmlFor="height">Height ({unit === "metric" ? "cm" : "in"})</Label>
            <Input id="height" type="number" {...register("height")} className="mt-1.5" placeholder={unit === "metric" ? "175" : "69"} />
          </div>
          <div>
            <Label htmlFor="weight">Weight ({unit === "metric" ? "kg" : "lbs"})</Label>
            <Input id="weight" type="number" {...register("weight")} className="mt-1.5" placeholder={unit === "metric" ? "75" : "165"} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Activity Level</Label>
            <Select defaultValue="moderate" onValueChange={(v) => setValue("activity", v as FormData["activity"])}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sedentary">Sedentary (desk job)</SelectItem>
                <SelectItem value="light">Light (1–3x/week)</SelectItem>
                <SelectItem value="moderate">Moderate (3–5x/week)</SelectItem>
                <SelectItem value="active">Active (6–7x/week)</SelectItem>
                <SelectItem value="very_active">Very Active (2x/day)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Goal</Label>
            <Select defaultValue="maintain" onValueChange={(v) => setValue("goal", v as "cut" | "maintain" | "bulk")}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="cut">Cut (lose fat)</SelectItem>
                <SelectItem value="maintain">Maintain</SelectItem>
                <SelectItem value="bulk">Bulk (gain muscle)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg">Calculate</Button>
      </form>

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="pt-4 pb-3 text-center">
                <p className="text-2xl font-bold">{result.bmr}</p>
                <p className="text-xs text-muted-foreground mt-0.5">BMR (kcal)</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-3 text-center">
                <p className="text-2xl font-bold text-primary">{result.tdee}</p>
                <p className="text-xs text-muted-foreground mt-0.5">TDEE (kcal)</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Daily Targets: {result.calories} kcal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-3xl font-bold text-blue-400">{result.protein}g</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Protein</p>
                  <p className="text-xs text-muted-foreground">{result.protein * 4} kcal</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-yellow-400">{result.carbs}g</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Carbs</p>
                  <p className="text-xs text-muted-foreground">{result.carbs * 4} kcal</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-orange-400">{result.fat}g</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Fat</p>
                  <p className="text-xs text-muted-foreground">{result.fat * 9} kcal</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
