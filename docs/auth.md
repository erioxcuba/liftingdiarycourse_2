# Auth Coding Standards

## Auth Provider: Clerk

**This app uses [Clerk](https://clerk.com) exclusively for authentication.** Do not use any other auth library (NextAuth, Auth.js, Lucia, etc.).

## Getting the Current User

Use Clerk's `auth()` helper in server components and data helpers to get the authenticated user's ID:

```ts
import { auth } from "@clerk/nextjs/server";

const { userId } = await auth();
```

Never read the user ID from URL params, request bodies, or any client-supplied input.

## Protecting Pages

Use Clerk's `auth()` to guard server components. Redirect unauthenticated users rather than rendering protected content:

```tsx
// app/dashboard/page.tsx — Server Component
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) redirect("/sign-in");

  // ... render page
}
```

For route-level protection across many pages, configure `clerkMiddleware` in `middleware.ts` to protect routes instead of adding guards to every page individually.

## Middleware

Route protection is configured in `middleware.ts` using `clerkMiddleware`:

```ts
// middleware.ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) await auth.protect();
});

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
```

## UI Components

Use Clerk's pre-built components for sign-in, sign-up, and user profile UI. Do not build custom auth forms:

```tsx
import { SignIn } from "@clerk/nextjs";
import { SignUp } from "@clerk/nextjs";
import { UserButton } from "@clerk/nextjs";
```

## Passing userId to Data Helpers

Always get `userId` from `auth()` in the server component and pass it down to `/data` helpers. Never let data helpers call `auth()` themselves — keep data helpers pure and testable.

```tsx
// app/dashboard/page.tsx
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getWorkoutsForUser } from "@/data/workouts";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const workouts = await getWorkoutsForUser(userId);

  return <WorkoutList workouts={workouts} />;
}
```

## What Not To Do

- **Never** use `getServerSession`, `getSession`, or any non-Clerk auth API.
- **Never** store the user's auth state in React state or context — Clerk handles this.
- **Never** read `userId` from cookies, headers, or URL params manually.
- **Never** call `auth()` inside `/data` helper functions — accept `userId` as a parameter instead.
