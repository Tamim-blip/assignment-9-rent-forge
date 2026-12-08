<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# RentForge — project context

RentForge is an equipment rental marketplace that connects equipment owners with customers who need to rent equipment for a specific period.

- **Customers** browse approved equipment, save favourites, book rentals, and pay through Stripe Checkout.
- **Owners** list equipment, manage their own listings, and track rentals and earnings for their equipment.
- **Admins** moderate users and equipment, oversee all rentals, and see platform-wide analytics.

The three roles are `customar` (customer/renter), `owner`, and `admin`.

This repository is built to a fixed assignment brief. The brief defines the feature scope; do not expand scope on your own, and do not build the whole application in one go.

## Repositories

The project is split into two sibling repositories:

- **Client (this repo):** Next.js App Router, TypeScript, Tailwind, shadcn/Base UI, Better Auth.
- **Server:** `../assignment-9-rental-server` — Express 5 + MongoDB driver, plain JavaScript (ESM). The foundation and a first real endpoint exist (`POST /api/equipment`); the rest of the feature endpoints are not built yet.

## Current state

- No API routes exist on the client except the Better Auth catch-all (`src/app/api/auth/[...all]/route.tsx`).
- Public routes live in the `(root)` group: the layout renders the navbar, and the homepage currently renders only the hero banner. `/equipment`, `/about`, and `/contact` are linked in the navbar but not built.
- Auth routes live in the `(auth)` group: `/login` and `/register` with email/password and Google.
- Dashboard routes live in the `(dashBoard)` group: `/dashBoard/{admin,owner,customar}` with a role-based sidebar. Most nested pages are placeholders (the owner Add Equipment form is real), and **there is no route guard yet** — do not assume private routes are protected.
- Equipment creation is wired end to end: the owner "Add equipment" form uploads an image to ImgBB and POSTs to `/api/equipment`. Reading, updating, and deleting equipment, favourites, bookings, payments, and analytics do not exist yet.
- MongoDB database name is `assignment-9-rent-forge` in both repositories. Better Auth manages its own user/session collections; the server also declares `user`, `equipments`, and `bokings` collections in `src/config/database.js`.

Keep this section short and update it as the project grows.

# Technology stack

## Frontend (this repo)

- Next.js 16 App Router, React 19, TypeScript.
- Tailwind CSS v4 (tokens in `src/app/globals.css`).
- shadcn/ui generated on Base UI (`@base-ui/react`), style `base-nova`.
- HeroUI (`@heroui/react`) for the auth form primitives; keep that split instead of rewriting auth pages with other form components.
- Better Auth (`better-auth` with the MongoDB adapter) for sessions, email/password, and Google login.
- Lucide icons.

## Backend (`../assignment-9-rental-server`)

- Express 5, JavaScript with ESM (`"type": "module"`), MongoDB Node driver.
- Must verify Better Auth JWTs and enforce role-based access with middleware: `verifyToken`, `verifyRenter`, `verifyOwner`, `verifyAdmin`.
- Owns all critical calculations: rental duration, totals, availability checks, Stripe Checkout session creation, and payment verification.

## Authentication rules

- Client authentication is already implemented and must not be replaced or rewritten.
- Do not add another authentication library.
- Never trust a role sent by the browser. The backend must read the role from the verified token/session and check resource ownership.
- The Better Auth config currently does **not** enable the JWT plugin. Backend JWT verification will require enabling it (and sharing the signing secret or keys with the server). Explain the change and confirm before altering auth config.

# Commands

## Client (this repo)

- Package manager is npm (`package-lock.json`); Next 16.4.6.
- `npm run dev`, `npm run build`, `npm start`, `npm run lint`.
- No test runner or typecheck script. Typecheck with `npx tsc --noEmit`.
- Route types (`LayoutProps`, `PageProps`) are generated globals, not imports. A fresh clone has none until `npx next typegen`, `next dev`, or `next build` runs, so `tsc` fails before then.
- Lint one file with `npm run lint -- src/app/(root)/page.tsx` (the script is bare `eslint`).

## Server (`../assignment-9-rental-server`)

- npm; listens on port `3001` by default.
- `npm run dev` (`node --watch src/index.js`) and `npm start` (`node src/index.js`).
- `npm test` is still the npm placeholder and exits with an error; there is no test runner yet.
- Do not add server dependencies or scripts without explaining why.

## Server API foundation

- Entry point: `src/index.js` connects to MongoDB first, then starts the app from `src/app.js`. `src/app.js` builds the Express app so it can be tested or imported separately.
- `src/config/env.js` loads dotenv and fails fast if `BETTER_AUTH_DB_URI` is missing. Defaults: `PORT=3001`, `DB_NAME=assignment-9-rent-forge`, `CLIENT_URL=http://localhost:3000`.
- `src/config/database.js` opens one shared Mongo client and exports `connectToMongoDB`, `userCollection`, `equipmentCollection`, and `bookingCollection`. The bookings collection is currently spelled `bokings`; treat that as existing state and ask before renaming it.
- Middleware lives in `src/middleware`: `notFound.js` handles unmatched routes, `errorHandler.js` handles all thrown errors. Both must stay registered last in `app.js`.
- Feature modules live in `src/modules/<name>/<name>.routes.js`. The `users`, `equipments`, and `bookings` routers are mounted at `/api/users`, `/api/equipment`, and `/api/bookings`. `users` and `bookings` still have placeholder `GET /` handlers; `equipments` has a real create endpoint.
- `POST /api/equipment` accepts the equipment payload, forces `status: "Pending"` and `createdAt` server-side, and returns `201` with `insertedId`. There is no root or health route at the moment.
- Security gap: `POST /api/equipment` is unauthenticated, does not validate the payload, and trusts the `owner` object sent by the browser. Before production, verify the session/JWT, validate fields, and read the owner from the token.
- Response shape is fixed: success `{ success: true, message, data }`, error `{ success: false, message, details? }`. Always use `sendSuccess` / `sendError` from `src/utils/apiResponse.js`.
- CORS allows only `CLIENT_URL` by default and sends credentials. JSON bodies are parsed with `express.json()`; malformed JSON returns `400` with a friendly message.
- `.env.example` is committed with placeholders; `.env` is gitignored and must never be committed. Server variables: `PORT`, `BETTER_AUTH_DB_URI`, `DB_NAME`, `CLIENT_URL`.
- Not built yet: equipment read/update/delete, JWT/RBAC middleware (`verifyToken`, `verifyRenter`, `verifyOwner`, `verifyAdmin`), shared validation, schemas, and analytics. Do not add a repository/service layer unless the user asks.

# Toolchain quirks

- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and `reactCompiler`. Cache Components makes PPR the default: uncached async reads must be under `<Suspense>` or opt into `'use cache'`. React Compiler handles memoization, so don't add `useMemo`/`useCallback` by default.
- `params` / `searchParams` are Promises in this version; use the generated `PageProps<"/route">` / `LayoutProps<"/route">` helpers and await them.
- Tailwind v4 is wired through the Turbopack CSS loader in `next.config.ts`. There is no `tailwind.config.*` or `postcss.config.*` — theme tokens live as CSS variables in `src/app/globals.css`.
- UI primitives are Base UI (`@base-ui/react/*`), not Radix. Match the existing patterns in `src/components/ui` (`data-slot` attributes, `cva` variants where present).
- `cn` comes from the `cn` npm package; `src/lib/utils.ts` only re-exports it. Generated components import `from "cn"` — match that rather than adding `clsx`/`tailwind-merge`.
- Path alias: `@/*` → `src/*`.

# Conventions and state

- `src/components/ui/*` is generated shadcn code (style `base-nova`, RSC, lucide icons per `components.json`). Prefer `npx shadcn@latest add <component>`; put product components outside `components/ui`.
- `next-env.d.ts` and `.next/` are generated and gitignored — never edit or commit them.
- Lint baseline (do not attribute these to your change unless you touched those files): two errors from `react-hooks/set-state-in-effect` in `src/components/ui/carousel.tsx` and `src/hooks/use-mobile.ts`, plus warnings for `<img>` in `src/components/auth/image-upload-field.tsx` and an unused `useRef` in `src/components/dashBoard/dashBoardSideBar.tsx`.

## Auth and data conventions

- Role values are `"admin" | "owner" | "customar"` (Better Auth `additionalFields.role`, default `"customar"`, `input: false`). Google sign-ins therefore get the customer role by default.
- The spelling `customar` is used in the auth enum, the dashboard route folder (`(dashBoard)/dashBoard/customar`), and the sidebar links. It is intentional existing code, not a typo to fix in passing. Renaming it requires a coordinated migration of the enum, routes, links, and stored documents — ask first.
- `authClient` currently hardcodes `baseURL: "http://localhost:3000"` in `src/lib/auth-client.ts`. That is a known production concern; do not copy the pattern into new code.
- Auth state is read with `useSession` from `@/lib/auth-client`; sign-in/out helpers come from the same file. Do not invent a second session mechanism.
- Environment variables already in use: `BETTER_AUTH_DB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_IMAGE_BB_API`, and `NEXT_PUBLIC_API_URL` (optional in development; defaults to `http://localhost:3001`). Never print or commit their values.
- Image uploads go through ImgBB using `NEXT_PUBLIC_IMAGE_BB_API`. Profile images use the register-page flow; equipment images use `uploadEquipmentImage` in `src/lib/action/equipments.ts`.
- Equipment API types live in `src/types/equipment.ts`; keep shared client types in `src/types/*.ts`, not inside the action file.
- Client API helpers live in `src/lib/action/*.ts` and use `process.env.NEXT_PUBLIC_API_URL` with a localhost fallback. Set `NEXT_PUBLIC_API_URL` in deployed environments and never hardcode API URLs elsewhere.
- Match the existing naming and file layout: route groups in `src/app`, shared components in `src/components/shered` (existing spelling) or `/auth` and `/dashBoard`, library code in `src/lib`.

# Application scope (assignment brief)

Implement only the requested piece, but keep these requirements in mind so nothing is built in a way that blocks them.

## Public pages

- Homepage: navbar with logo, site name, links, auth actions, and dashboard access when logged in; hero; 6 featured approved equipment items; categories; why choose us; at least 4 customer reviews; at least 2 more meaningful sections; footer. Required sections should use Framer Motion where appropriate.
- All Equipment: responsive three-column desktop grid; each card shows image (16:9), name, category, price, rental type, location, availability, and a View Details action.
- Filters and sorting must run on the backend (Express + MongoDB), not only in the browser: search by name and location, filter by category, rental type, price range, and availability; sort by price low-to-high, price high-to-low, and recently added.

## Equipment details, favourites, booking

- Private details page: name, description, category, price and rental type, location, available quantity, image, owner information, and rental terms.
- Favourites stored in MongoDB: add, list, remove; customers can open details and remove items from the favourites page.
- Booking modal collects start date, end date, quantity, contact number, delivery address, and notes.
- Validate dates, calculate duration and total, check availability, reject invalid or unavailable bookings, then redirect to Stripe Checkout.

## Stripe payments

1. Customer submits a booking.
2. Backend validates the booking and availability.
3. Backend calculates the amount.
4. Backend creates the Checkout session.
5. Customer pays.
6. Backend verifies success (webhook and/or session lookup).
7. Booking payment status is updated.
8. Payment details are stored in the payments collection.
9. Customer lands on the success page.

Never trust amounts from the browser. Never mark a booking paid just because the success page was visited. Guard against duplicate payments.

## Dashboards

- **Customer:** My Rentals (equipment name, rental dates, booking date, total, payment status, booking status), Favourites, Profile (name, email where supported, image, phone, address).
- **Owner:** Add Equipment (name, description, category, location, price, rental type Daily/Weekly/Monthly, quantity, condition, brand, model, ImgBB image, terms; default Pending status; owner info), My Equipment (own listings, edit, delete, details, approval status), My Equipment Rental (customer details, duration, quantity, amount, payment and booking status), My Profile.
- **Admin:** All Users (list, roles, registration dates, change role, manage), All Equipment (all listings, approve/reject with Pending/Approved/Rejected, edit, delete), All Rentals (customer, owner, equipment, duration, amount, payment and booking status), My Profile.

## Advanced challenges

1. Server-side search and filtering by title/category and category/availability.
2. Real JWT verification and RBAC middleware; users must not read or modify resources they do not own.
3. Real MongoDB analytics: admin totals (users, equipment, bookings, pending approvals, completed rentals, revenue, monthly bookings) and owner totals (listed equipment, completed rentals, earnings, monthly earnings). No hardcoded sample values.

# UI/UX design system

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

- Use Motion for React (Framer Motion) where appropriate; the brief requires it on homepage sections.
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

# Coding principles

The author is learning full-stack development and must be able to read and maintain everything written here.

Prioritise, in order: correctness, security, readability, maintainability, then simplicity. Reuse where it genuinely helps.

- Write beginner-friendly code. Prefer straightforward logic over clever one-liners or dense expressions.
- Use descriptive names for variables, functions, and components.
- Keep functions focused on one responsibility and avoid deep nesting; use early returns.
- Avoid unnecessary abstractions, custom hooks, helpers, design patterns, or micro-optimisations.
- Avoid overengineering and premature optimisation.
- Use TypeScript types properly on the client. Keep the server in plain, readable JavaScript.
- Add short comments only where the logic is non-obvious or security-relevant.
- Always handle loading, error, empty, and success states in the UI.
- Keep client data types aligned with the real API response — inspect the API before assuming a shape.
- When there are two workable approaches, choose the simplest reliable one and mention the trade-off.

# Security and data integrity

- Never expose MongoDB credentials, Stripe secret keys, or Better Auth secrets. They belong in environment variables, never in the repo or client bundle.
- Validate all incoming backend data: required fields, allowed values, dates, quantities, and ownership.
- Verify the JWT on the backend and enforce role permissions there. Frontend checks are only for UX.
- Verify ownership before any update or delete (equipment, bookings, favourites, profiles).
- Recalculate rental amount, duration, and availability on the server; ignore client-supplied totals.
- Prevent duplicate or fraudulent payment processing; make webhook handling idempotent.
- Do not trust roles, prices, owner IDs, or payment status sent by the browser.
- Keep the public site limited to approved equipment; pending or rejected listings must not appear publicly.

# Deployment and production quality

The app must work in production, not only on localhost.

- Configure CORS deliberately on the Express server for the deployed client origin.
- Use environment-based API URLs on the client instead of `localhost`.
- Verify that `BETTER_AUTH_URL`, Google OAuth redirect URLs, and Stripe webhook/return URLs match the deployed domain.
- Make sure a private route does not redirect a logged-in user to login after a refresh; wait for the session to load before redirecting.
- Test `npm run build` and the production start, not only `npm run dev`.
- Keep responsive layouts working from mobile to desktop.
- Add sensible loading and error pages where the brief expects them.

# How to work in this repository

- Inspect the relevant files before changing anything, and check whether the feature already exists.
- Make the smallest complete change that fits the existing architecture; do not rewrite working code, rename things, or touch unrelated files.
- Do not modify authentication, the dashboard shell, or the design system unless the request requires it.
- Do not assume database schemas or API shapes — read the actual code first.
- Never delete user work without confirming it is safe.
- If an important detail is ambiguous or a change could be destructive, ask before acting.
- Do not create extra documentation or project files unless asked.
- Do not implement unrequested assignment requirements just because they are in the brief.

# How to explain work

For an implementation or fix:

1. Explain briefly what needs to change and why.
2. Name the files involved.
3. Implement it in understandable code.
4. Walk through the important parts.
5. Mention required environment variables, API changes, or database changes.
6. Explain how to test it.

For debugging:

1. Identify the real root cause.
2. Explain why it happens.
3. Show the correction.
4. Explain how to avoid it next time.

Assume no advanced knowledge; explain unfamiliar concepts in simple technical language. Never dump code without explanation.
