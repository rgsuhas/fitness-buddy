import { db } from "./db";

export async function exportData(): Promise<void> {
  const [exercises, plans, logs, settings] = await Promise.all([
    db.exercises.toArray(),
    db.workoutPlans.toArray(),
    db.workoutLogs.toArray(),
    db.settings.toArray(),
  ]);

  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    data: { exercises, plans, logs, settings },
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `fitness-buddy-${new Date().toISOString().split("T")[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importData(file: File): Promise<{ success: boolean; message: string }> {
  try {
    const text = await file.text();
    const payload = JSON.parse(text);

    if (!payload.version || !payload.data) {
      return { success: false, message: "Invalid backup file format" };
    }

    const { plans, logs, settings } = payload.data;

    await Promise.all([
      db.workoutPlans.clear(),
      db.workoutLogs.clear(),
      db.settings.clear(),
    ]);

    if (plans?.length) await db.workoutPlans.bulkAdd(plans.map(({ id: _id, ...p }: { id?: number; [key: string]: unknown }) => p));
    if (logs?.length) await db.workoutLogs.bulkAdd(logs.map(({ id: _id, ...l }: { id?: number; [key: string]: unknown }) => l));
    if (settings?.length) await db.settings.bulkAdd(settings.map(({ id: _id, ...s }: { id?: number; [key: string]: unknown }) => s));

    return { success: true, message: `Restored ${plans?.length ?? 0} plans and ${logs?.length ?? 0} workout logs` };
  } catch {
    return { success: false, message: "Failed to parse backup file" };
  }
}
