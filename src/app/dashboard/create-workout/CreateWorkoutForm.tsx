"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { createWorkoutAction } from "./actions";
import type { Exercise } from "@/db/schema";

interface Props {
  exercises: Exercise[];
  defaultDate: string;
}

export function CreateWorkoutForm({ exercises, defaultDate }: Props) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  function toggleExercise(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  return (
    <form action={createWorkoutAction} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Workout name</Label>
        <Input
          id="name"
          name="name"
          placeholder="e.g. Push Day"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          name="date"
          type="date"
          defaultValue={defaultDate}
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Exercises</Label>
        <div className="flex flex-col gap-2">
          {exercises.map((ex) => {
            const checked = selectedIds.includes(ex.id);
            return (
              <Card
                key={ex.id}
                onClick={() => toggleExercise(ex.id)}
                className={`cursor-pointer transition-colors ${
                  checked ? "border-primary bg-primary/5" : ""
                }`}
              >
                <CardContent className="px-4 py-3 flex items-center gap-3">
                  {checked && (
                    <input type="hidden" name="exerciseIds" value={ex.id} />
                  )}
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleExercise(ex.id)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span className="text-sm">{ex.name}</span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Button type="submit">Create Workout</Button>
    </form>
  );
}
