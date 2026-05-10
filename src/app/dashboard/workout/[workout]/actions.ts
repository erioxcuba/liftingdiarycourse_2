"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { updateWorkout } from "@/data/workouts";

const updateWorkoutSchema = z.object({
  workoutId: z.number().int().positive(),
  name: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  exerciseIds: z.array(z.number()).default([]),
});

export async function updateWorkoutAction(data: {
  workoutId: number;
  name: string;
  date: string;
  exerciseIds: number[];
}) {
  const parsed = updateWorkoutSchema.safeParse(data);
  if (!parsed.success) throw new Error("Invalid input");

  const { userId } = await auth();
  if (!userId) throw new Error("Unauthenticated");

  await updateWorkout(
    parsed.data.workoutId,
    userId,
    parsed.data.name,
    new Date(`${parsed.data.date}T00:00:00`),
    parsed.data.exerciseIds
  );

  return { date: parsed.data.date };
}
