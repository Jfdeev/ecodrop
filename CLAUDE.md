@AGENTS.md

# EcoDrop

Web app (PWA) for gamified disposal of medications and agricultural products in Cariacica/ES, Brazil. Users earn points by scanning QR codes at partner disposal points.

## Stack

- **Next.js 16** (App Router, Turbopack) + TypeScript + Tailwind v4
- **shadcn/ui** (Base UI primitives — use `render` prop, NOT `asChild`)
- **Drizzle ORM** + **NeonDB** (Postgres serverless, HTTP driver) — see `src/db/`
- **NextAuth v5** (Auth.js, credentials provider, JWT strategy) — see `src/lib/auth.ts`
- **html5-qrcode** for camera scanning
- **Leaflet** + react-leaflet for the map (always lazy-load via `next/dynamic`)
- **jose** for QR Code JWT signing/verifying

## Conventions

- Mobile-first design, max width `max-w-md` for app pages
- Color tokens: primary is green-600 (`#16A34A`). Use `bg-primary`, `text-primary`, `secondary`, `accent` — defined in `src/app/globals.css` via OKLCH
- Route protection lives in `src/proxy.ts` (Next 16 renamed `middleware` → `proxy`) backed by `src/lib/auth.config.ts`
- CPF handling: encrypted at rest with AES-256-GCM (`src/lib/crypto.ts`), masked in UI via `maskCpf()` (`src/lib/validators.ts`)
- QR Code payload is a signed JWT with `partnerId`, `productType`, `weightKg`, `nonce`. 10-min TTL. Nonce stored in `disposals.qr_token` UNIQUE to prevent reuse

## Setup

1. Create a project on [Neon](https://console.neon.tech), copy the **pooled** connection string
2. Paste into `.env.local` as `DATABASE_URL=...`
3. `npm run db:push` — push schema to Neon
4. `npm run db:seed` — populate parceiros and benefícios
5. `npm run dev`

## Useful commands

- `npm run dev` — Next dev server with Turbopack
- `npm run db:push` — push Drizzle schema to Neon (dev workflow, no migrations files)
- `npm run db:generate` / `db:migrate` — proper migration workflow for production
- `npm run db:studio` — open Drizzle Studio in browser
- `npm run db:seed` — re-seed parceiros + benefícios (deletes existing first)

## Testing the QR flow

1. Sign up at `/register`
2. Complete onboarding
3. Open `/admin/qr-generator` in another tab → pick partner + product → "Gerar QR Code"
4. On phone or same browser, go to `/scan` → scan the displayed QR on screen
5. Expect "+X pts" success modal; dashboard reflects new stats
