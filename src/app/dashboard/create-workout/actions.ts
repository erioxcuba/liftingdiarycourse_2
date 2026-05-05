"use server";

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { createWorkout } from "@/data/workouts";

export async function createWorkoutAction(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthenticated");

  const name = formData.get("name") as string;
  const date = formData.get("date") as string;
  const exerciseIds = formData
    .getAll("exerciseIds")
    .map((id) => Number(id));

  await createWorkout(userId, name, new Date(`${date}T00:00:00`), exerciseIds);

  redirect(`/dashboard?date=${date}`);
}
