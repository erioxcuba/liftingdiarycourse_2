# Data Fetching

## The Rule: Server Components Only

All data fetching in this app **must** be done exclusively via React Server Components.

**Never** fetch data via:
- Route handlers (`app/api/...`)
- Client components (`"use client"`)
- Third-party data-fetching libraries (SWR, React Query, etc.)
- `useEffect` + `fetch`

If you need data in a client component, fetch it in a parent server component and pass it down as props.

## Database Access: `/data` Directory Only

All database queries must go through helper functions located in the `/data` directory. These functions use Drizzle ORM — **never write raw SQL**.

```
src/
  data/
    workouts.ts     # e.g. getWorkoutsForUser()
    exercises.ts    # e.g. getExercisesForUser()
    ...
```

## Security: Users Must Only Access Their Own Data

This is non-negotiable. Every helper function in `/data` must scope its query to the authenticated user's ID. Never query a resource by ID alone — always filter by both the resource ID and the current user's ID.

**Wrong:**
```ts
// ❌ Any logged-in user can access any workout by guessing the ID
export async function getWorkout(workoutId: string) {
  return db.query.workouts.findFirst({
    where: eq(workouts.id, workoutId),
  });
}
```

**Correct:**
```ts
// ✅ Scoped to the authenticated user
export async function getWorkout(workoutId: string, userId: string) {
  return db.query.workouts.findFirst({
    where: and(
      eq(workouts.id, workoutId),
      eq(workouts.userId, userId)
    ),
  });
}
```

The `userId` must come from the authenticated session (e.g. `auth()` from your auth library), never from user-controlled input like URL params or request bodies.

## Pattern: Server Component + Data Helper

```tsx
// app/workouts/page.tsx — Server Component
import { getWorkoutsForUser } from "@/data/workouts";
import { auth } from "@/lib/auth";

export default async function WorkoutsPage() {
  const session = await auth();
  const workouts = await getWorkoutsForUser(session.user.id);

  return <WorkoutList workouts={workouts} />;
}
```

```ts
// data/workouts.ts
import { db } from "@/lib/db";
import { workouts } from "@/lib/schema";
import { eq } from "drizzle-orm";

export async function getWorkoutsForUser(userId: string) {
  return db.query.workouts.findMany({
    where: eq(workouts.userId, userId),
  });
}
```
