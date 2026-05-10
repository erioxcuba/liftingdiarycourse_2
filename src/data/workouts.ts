import { db } from "@/db";
import { workouts, workoutExercises, exercises } from "@/db/schema";
import { eq, and, gte, lt } from "drizzle-orm";

export async function createWorkout(
  userId: string,
  name: string,
  date: Date,
  exerciseIds: number[]
) {
  const [workout] = await db
    .insert(workouts)
    .values({ userId, name, startedAt: date })
    .returning();

  if (exerciseIds.length > 0) {
    await db.insert(workoutExercises).values(
      exerciseIds.map((exerciseId, index) => ({
        workoutId: workout.id,
        exerciseId,
        order: index + 1,
      }))
    );
  }

  return workout;
}

export async function getWorkoutsForUserOnDate(userId: string, date: Date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  return db.query.workouts.findMany({
    where: and(
      eq(workouts.userId, userId),
      gte(workouts.startedAt, startOfDay),
      lt(workouts.startedAt, endOfDay)
    ),
    with: {
      workoutExercises: {
        with: {
          exercise: true,
        },
        orderBy: (we, { asc }) => [asc(we.order)],
      },
    },
  });
}

export async function getWorkout(workoutId: number, userId: string) {
  return db.query.workouts.findFirst({
    where: and(eq(workouts.id, workoutId), eq(workouts.userId, userId)),
    with: {
      workoutExercises: {
        with: { exercise: true },
        orderBy: (we, { asc }) => [asc(we.order)],
      },
    },
  });
}

export async function updateWorkout(
  workoutId: number,
  userId: string,
  name: string,
  date: Date,
  exerciseIds: number[]
) {
  const [workout] = await db
    .update(workouts)
    .set({ name, startedAt: date })
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)))
    .returning();

  if (!workout) throw new Error("Workout not found");

  await db
    .delete(workoutExercises)
    .where(eq(workoutExercises.workoutId, workoutId));

  if (exerciseIds.length > 0) {
    await db.insert(workoutExercises).values(
      exerciseIds.map((exerciseId, index) => ({
        workoutId: workout.id,
        exerciseId,
        order: index + 1,
      }))
    );
  }

  return workout;
}
