# Pickfoo restaurant web app

Next.js 16 (App Router) web app for restaurant owners at restaurant.pickfoo.in. Talks to `backend/restaurant-api` (`NEXT_PUBLIC_API_URL`; local dev uses `http://localhost:<RESTAURANT_PORT>/api/v1`) and its Socket.io server for live orders (`NEXT_PUBLIC_SOCKET_URL`, `NEXT_PUBLIC_SOCKET_IO_PATH`).

The same features exist in the Flutter app at `../application/`: keep the two in step when changing owner flows.

## Commands

```bash
pnpm dev      # port 3003
pnpm build    # also the typecheck; build_errors.txt / errors.txt are old build logs, not live
pnpm lint
```

## Layout

- `app/(owner)/<section>/page.tsx`: authed owner pages (orders, menu, restaurants, transactions, withdrawals, bank-accounts…); auth pages (`login`, `register`, `forgot-password`, `reset-password`, `verify-email`) sit at the top level.
- `lib/axios.ts`: shared API client; `lib/upload.ts`: S3 uploads; `lib/gstValidator.ts`.
- `schemas/`: zod schemas for forms (react-hook-form + `@hookform/resolvers`).
- React Query for server data, Zustand in `store/`, hooks in `hooks/`, providers in `providers/`.
- Maps: Leaflet / react-leaflet (must be client-only components).

One owner has one restaurant (recent change). Don't reintroduce multi-restaurant assumptions.
