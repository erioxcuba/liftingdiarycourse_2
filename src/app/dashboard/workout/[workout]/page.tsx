import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import { format } from "date-fns";
import { getWorkout } from "@/data/workouts";
import { getAllExercises } from "@/data/exercises";
import { EditWorkoutForm } from "./EditWorkoutForm";

interface Props {
  params: Promise<{ workout: string }>;
}

export default async function EditWorkoutPage({ params }: Props) {
  const { workout: workoutIdParam } = await params;
  const workoutId = parseInt(workoutIdParam, 10);
  if (isNaN(workoutId)) notFound();

  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [workout, exercises] = await Promise.all([
    getWorkout(workoutId, userId),
    getAllExercises(),
  ]);

  if (!workout) notFound();

  const defaultDate = workout.startedAt
    ? format(workout.startedAt, "yyyy-MM-dd")
    : format(new Date(), "yyyy-MM-dd");

  const defaultExerciseIds = workout.workoutExercises.map(
    (we) => we.exerciseId
  );

  return (
    <div className="container mx-auto max-w-2xl py-10 px-4">
      <h1 className="text-2xl font-bold mb-8">Edit Workout</h1>
      <EditWorkoutForm
        workoutId={workout.id}
        defaultName={workout.name ?? ""}
        defaultDate={defaultDate}
        defaultExerciseIds={defaultExerciseIds}
        exercises={exercises}
      />
    </div>
  );
}
