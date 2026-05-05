# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## IMPORTANT: Documentation First

Before generating any code, Claude Code MUST first read and refer to the relevant documentation file(s) in the `/docs` directory. All implementation decisions should be grounded in those docs. If no relevant doc exists, flag this to the user before proceeding.

-/docs/ui.md
-/docs/data-fetching.md
-/docs/data-mutations.md
-/docs/auth.md

## Commands

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Production build
npm run lint     # Run ESLint
```

## Stack

- **Next.js 16** with App Router (`src/app/`)
- **React 19**
- **Tailwind CSS v4** (configured via `postcss.config.mjs`, no `tailwind.config` file)
- **TypeScript**

## Architecture

This is a fresh Next.js App Router project. The entry point is `src/app/page.tsx`. The root layout in `src/app/layout.tsx` sets up Geist fonts via CSS variables (`--font-geist-sans`, `--font-geist-mono`) and a flex column body that stretches full height.

Tailwind v4 is used — configuration is done through CSS `@theme` directives in `globals.css` rather than a JS config file.
