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

## UI/UX design system

Follow this whenever designing, creating, or modifying any UI in this project. It is a requirement, not a suggestion.

### Visual identity

- Brand colours: Deep Navy `#101F35` and Signal Orange `#FF702E`. They are defined in `src/app/globals.css` as `--brand-navy` / `--brand-orange`, exposed as `bg-brand-navy`, `text-brand-orange`, `border-brand-orange`, etc. Use those tokens, never raw hex.
- Interface appearance: light-first, with strategically placed dark sections.
- Primary font: Manrope (`--font-manrope`, already wired to `--font-sans` and `--font-heading`).
- Overall aesthetic: premium, modern, professional, confident, clean, and distinctive.
- Treat the established design system and existing components as the single source of truth.

### Colour usage

- Deep Navy: navigation, headings, dark sections, and important structural elements.
- Signal Orange: primary CTAs, active states, prices, and important highlights. Use it deliberately and sparingly so it stays a signal.
- Light backgrounds and white surfaces should remain dominant.
- Do not introduce unrelated colours or excessive gradients.
- Use semantic colours consistently for success, warning, error, and information states.

### Typography

- Manrope is the only primary typeface; use the existing `font-sans` / `font-heading` variables.
- Maintain consistent font sizes, weights, and line heights with the established typography scale. Do not invent a new scale.

### Spacing, layout, and tokens

- Follow the established 8px spacing system.
- Maintain consistent content widths, margins, padding, and section spacing across pages.
- Reuse the design tokens in `src/app/globals.css` (colour, radius `--radius-*`, borders, shadows) instead of hard-coding values.
- Maintain consistent dimensions, borders, radii, shadows, and alignment.
- Use consistent equipment image aspect ratios, preferably 16:9.
- Design for mobile, tablet, laptop, and desktop. Prevent horizontal overflow and broken layouts.

### Components

- Keep navbar, logo, sidebar, buttons, cards, forms, badges, icons, and image dimensions visually consistent across the entire application.
- Reuse existing primitives in `src/components/ui` and existing product components before creating anything new; new product components belong outside `components/ui` (see Conventions and state).
- Match the existing component patterns in `src/components/ui` (`data-slot` attributes, `cva` variants, Base UI, `cn` from the `cn` package).
- Use Lucide icons consistently.
- Use modern X branding instead of the outdated Twitter bird where applicable.

### Motion

- Use Motion for React (Framer Motion) where appropriate.
- Prefer subtle, smooth, professional animations; avoid excessive or distracting movement.
- Respect reduced-motion preferences (`prefers-reduced-motion`).
- `motion` is not currently a dependency. Do not import it until it is added, and confirm before adding new packages.

## UI work rules

1. Before designing anything, inspect the existing homepage, components, theme configuration, and design tokens.
2. Never invent a new palette, font, typography scale, spacing system, button style, or visual pattern when an established one already exists.
3. If an essential design decision is not defined and cannot be inferred from the existing project, ask before establishing a new standard.
4. Be creative with layouts and compositions while preserving the same visual identity.
5. Every new page must look like it belongs to the same product.
6. Do not redesign unrelated pages or modify unrelated functionality.
7. Preserve existing code, architecture, and project conventions unless explicitly requested to change them.

Consistency is mandatory. Creativity should improve the experience without breaking the established design system.
