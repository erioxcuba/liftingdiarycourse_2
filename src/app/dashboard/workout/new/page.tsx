import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { getAllExercises } from "@/data/exercises";
import { CreateWorkoutForm } from "./CreateWorkoutForm";

export default async function NewWorkoutPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const exercises = await getAllExercises();
  const todayStr = format(new Date(), "yyyy-MM-dd");

  return (
    <div className="container mx-auto max-w-2xl py-10 px-4">
      <h1 className="text-2xl font-bold mb-8">New Workout</h1>
      <CreateWorkoutForm exercises={exercises} defaultDate={todayStr} />
    </div>
  );
}
