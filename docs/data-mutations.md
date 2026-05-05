# Data Mutations

## Database Access: `/data` Directory Only

All database mutations must go through helper functions in the `src/data` directory. These functions wrap Drizzle ORM calls — **never write raw SQL or call `db` directly from a server action**.

```
src/
  data/
    workouts.ts     # e.g. createWorkout(), deleteWorkout()
    exercises.ts    # e.g. createExercise()
    ...
```

```ts
// data/workouts.ts
import { db } from "@/lib/db";
import { workouts } from "@/lib/schema";

export async function createWorkout(data: {
  userId: string;
  name: string;
  date: Date;
}) {
  return db.insert(workouts).values(data).returning();
}
```

## Server Actions: Colocated `actions.ts` Files

All data mutations must be performed via Next.js Server Actions. Server actions must live in a file named `actions.ts` colocated with the route that uses them.

```
src/app/dashboard/
  page.tsx
  actions.ts      ✅ colocated server actions

src/lib/
  actions.ts      ❌ do not put server actions here
```

Every `actions.ts` file must begin with `"use server"`.

## Typed Parameters — No `FormData`

Server action parameters must be explicitly typed. **Never use `FormData` as a parameter type.**

**Wrong:**
```ts
// ❌ FormData is untyped and bypasses validation
export async function createWorkoutAction(formData: FormData) {
  const name = formData.get("name");
  ...
}
```

**Correct:**
```ts
// ✅ Explicit typed params
export async function createWorkoutAction(data: {
  name: string;
  date: Date;
}) {
  ...
}
```

## Validation: Zod Required

Every server action must validate its arguments with Zod before touching the database. Never trust caller-supplied data.

```ts
// app/dashboard/workouts/actions.ts
"use server";

import { z } from "zod";
import { createWorkout } from "@/data/workouts";
import { auth } from "@/lib/auth";

const createWorkoutSchema = z.object({
  name: z.string().min(1),
  date: z.date(),
});

export async function createWorkoutAction(data: {
  name: string;
  date: Date;
}) {
  const parsed = createWorkoutSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }

  const session = await auth();
  return createWorkout({ ...parsed.data, userId: session.user.id });
}
```

## Security: userId from Session Only

The `userId` must always come from the authenticated session inside the server action. Never accept a `userId` as a parameter from the caller.

**Wrong:**
```ts
// ❌ Caller controls which user's data is mutated
export async function deleteWorkoutAction(workoutId: string, userId: string) {
  await deleteWorkout(workoutId, userId);
}
```

**Correct:**
```ts
// ✅ userId sourced from server-side session
export async function deleteWorkoutAction(workoutId: string) {
  const session = await auth();
  await deleteWorkout(workoutId, session.user.id);
}
```

## Redirects: Client-Side Only

Never call `redirect()` inside a server action. Server actions must return data or throw errors — navigation is the caller's responsibility.

**Wrong:**
```ts
// ❌ redirect() inside a server action
export async function createWorkoutAction(data: { name: string; date: Date }) {
  await createWorkout(...);
  redirect("/dashboard"); // never do this
}
```

**Correct:**
```ts
// ✅ Server action just returns; client handles navigation
export async function createWorkoutAction(data: { name: string; date: Date }) {
  await createWorkout(...);
}
```

```tsx
// ✅ Client component redirects after the action resolves
const router = useRouter();

async function handleSubmit() {
  await createWorkoutAction(data);
  router.push("/dashboard");
}
```

## Summary

| Rule | Requirement |
|------|-------------|
| DB calls | Helper functions in `src/data/` only |
| Mutation entry point | Server actions in colocated `actions.ts` |
| Parameter types | Explicit TypeScript types — no `FormData` |
| Validation | Zod on every server action |
| `userId` source | Authenticated session only, never caller input |
| Redirects | Client-side only via `useRouter` — never `redirect()` in server actions |
