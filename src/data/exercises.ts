import { db } from "@/db";
import { exercises } from "@/db/schema";

export async function getAllExercises() {
  return db.query.exercises.findMany({
    orderBy: (e, { asc }) => [asc(e.name)],
  });
}
