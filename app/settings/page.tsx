"use client";

import { useState, useEffect } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { exportData, importData } from "@/lib/data-transfer";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { Download, Upload, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const settings = useLiveQuery(() => db.settings.toArray());
  const [name, setName] = useState("");
  const [weightUnit, setWeightUnit] = useState<"kg" | "lbs">("kg");
  const [clearOpen, setClearOpen] = useState(false);

  useEffect(() => {
    if (settings?.[0]) {
      setName(settings[0].name ?? "");
      setWeightUnit(settings[0].weightUnit ?? "kg");
    }
  }, [settings]);

  async function saveSettings() {
    const existing = settings?.[0];
    if (existing?.id) {
      await db.settings.update(existing.id, { name, weightUnit, theme: (theme as "dark" | "light" | "system") ?? "system" });
    } else {
      await db.settings.add({ name, weightUnit, theme: (theme as "dark" | "light" | "system") ?? "system" });
    }
    toast.success("Settings saved");
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await importData(file);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
    e.target.value = "";
  }

  async function clearAll() {
    await Promise.all([db.workoutPlans.clear(), db.workoutLogs.clear(), db.settings.clear()]);
    setClearOpen(false);
    toast.success("All data cleared");
  }

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold pt-4">Settings</h1>

      {/* Profile */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="mt-1.5" />
          </div>
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Weight Unit</Label>
            <div className="flex gap-2 mt-1.5">
              {(["kg", "lbs"] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => setWeightUnit(u)}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    weightUnit === u ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>Theme</Label>
            <div className="flex gap-2 mt-1.5">
              {(["light", "dark", "system"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors capitalize ${
                    theme === t ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Button className="w-full" onClick={saveSettings}>Save Settings</Button>

      {/* Data */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full" onClick={exportData}>
            <Download className="h-4 w-4 mr-2" />
            Export Backup
          </Button>
          <div>
            <input
              type="file"
              accept=".json"
              id="import-file"
              className="hidden"
              onChange={handleImport}
            />
            <Button variant="outline" className="w-full" onClick={() => document.getElementById("import-file")?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              Import Backup
            </Button>
          </div>
          <Button variant="destructive" className="w-full" onClick={() => setClearOpen(true)}>
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All Data
          </Button>
        </CardContent>
      </Card>

      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear All Data?</DialogTitle>
            <DialogDescription>
              This will permanently delete all your workout plans, logs, and settings. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setClearOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={clearAll}>Clear Everything</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
