"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { createWorkout } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  exerciseIds: z.array(z.number()).default([]),
});

export async function createWorkoutAction(data: {
  name: string;
  date: string;
  exerciseIds: number[];
}) {
  const parsed = createWorkoutSchema.safeParse(data);
  if (!parsed.success) throw new Error("Invalid input");

  const { userId } = await auth();
  if (!userId) throw new Error("Unauthenticated");

  await createWorkout(
    userId,
    parsed.data.name,
    new Date(`${parsed.data.date}T00:00:00`),
    parsed.data.exerciseIds
  );

  return { date: parsed.data.date };
}
