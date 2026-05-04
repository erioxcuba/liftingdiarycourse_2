# UI Coding Standards

## Component Library

**Only shadcn/ui components may be used for UI in this project.**

Do not create custom components. Every piece of UI must be built from shadcn/ui primitives. If a needed component is not yet installed, add it via the CLI:

```bash
npx shadcn@latest add <component-name>
```

Browse available components at https://ui.shadcn.com/docs/components.

## Date Formatting

Use `date-fns` for all date formatting. Dates must follow this format:

```
1st Sep 2025
2nd Aug 2025
3rd Jan 2026
4th Jun 2024
```

Use the `do MMM yyyy` format token:

```ts
import { format } from "date-fns";

format(new Date("2025-09-01"), "do MMM yyyy"); // "1st Sep 2025"
format(new Date("2025-08-02"), "do MMM yyyy"); // "2nd Aug 2025"
```

Never use `toLocaleDateString`, `Intl.DateTimeFormat`, or any other date formatting approach.
