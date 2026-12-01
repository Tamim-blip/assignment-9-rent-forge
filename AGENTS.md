<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project guide

Equipment rental platform, early setup stage: only the App Router shell and a generated shadcn component library exist. `src/app/page.tsx` is still a placeholder.

## Commands

- Package manager is npm (`package-lock.json`); Next 16.4.6.
- `npm run dev`, `npm run build`, `npm start`, `npm run lint`.
- No test runner or typecheck script. Typecheck with `npx tsc --noEmit`.
- Route types (`LayoutProps`, `PageProps`) are generated globals, not imports. A fresh clone has none until `npx next typegen`, `next dev`, or `next build` runs, so `tsc` fails before then.
- Lint one file with `npm run lint -- src/app/page.tsx` (the script is bare `eslint`).

## Toolchain quirks

- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and `reactCompiler`. Cache Components makes PPR the default: uncached async reads must be under `<Suspense>` or opt into `'use cache'`. React Compiler handles memoization, so don't add `useMemo`/`useCallback` by default.
- `params` / `searchParams` are Promises in this version; use the generated `PageProps<"/route">` / `LayoutProps<"/route">` helpers and await them.
- Tailwind v4 is wired through the Turbopack CSS loader in `next.config.ts`. There is no `tailwind.config.*` or `postcss.config.*` — theme tokens live as CSS variables in `src/app/globals.css`.
- UI primitives are Base UI (`@base-ui/react/*`), not Radix. Match the existing patterns in `src/components/ui` (`data-slot` attributes, `cva` variants where present).
- `cn` comes from the `cn` npm package; `src/lib/utils.ts` only re-exports it. Generated components import `from "cn"` — match that rather than adding `clsx`/`tailwind-merge`.
- Path alias: `@/*` → `src/*`.

## Conventions and state

- `src/components/ui/*` is generated shadcn code (style `base-nova`, RSC, lucide icons per `components.json`). Prefer `npx shadcn@latest add <component>`; put product components outside `components/ui`.
- `next-env.d.ts` and `.next/` are generated and gitignored — never edit or commit them.
- Lint is already red on generated code: `src/components/ui/carousel.tsx` and `src/hooks/use-mobile.ts` trip `react-hooks/set-state-in-effect`, and `src/app/page.tsx` has an unused `Image` import. Don't attribute these to your change unless you touched those files.
