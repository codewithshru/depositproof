# DepositProof

**Don't lose your deposit when you move out.**

Tenants record the condition of a rented home at move-in, the landlord confirms it through a link, and both sides have the same dated record at move-out.

**Status:** code written; Supabase setup and deployment are pending.

## Folders

```
src/
  pages/        one file per screen
  components/   pieces shared by screens
  hooks/        sign-in and data loading
  lib/          database calls, photo resizing, types
supabase/
  migrations/   database script
  functions/    server code for the landlord link
public/         icon
docs/           product and technical notes
```

## Setup
1. `npm install`
2. Create a free project at https://supabase.com.
3. **SQL Editor:** paste all of `supabase/migrations/0001_init.sql` and run it once.
4. **Edge Functions → Deploy a new function → Via editor:** name it `shared`, paste `supabase/functions/shared/index.ts`, deploy, then turn **off** "Verify JWT" in the function's settings.
5. Copy `.env.example` to `.env` and add the project URL and publishable key.
6. **Authentication → Sign In / Providers → Google:** enable it with a Google OAuth client ID and secret. Add the callback URL shown there to the Google client.
7. **Authentication → URL Configuration:** Site URL `http://localhost:5173`, Redirect URL `http://localhost:5173/**`.
8. `npm run dev`

## Deploy (Cloudflare Pages)
Connect this repository, set build command `npm run build`, output folder `dist`, and add the two variables from `.env`. Then add the live address to the Supabase Site URL and Redirect URLs (`https://your-site.pages.dev/**`), and to the Google client's authorised origins.

## Documents

| File | What it covers |
|---|---|
| [docs/PRODUCT.md](docs/PRODUCT.md) | Problem, users, features, screens, scope, validation |
| [docs/TECHNICAL.md](docs/TECHNICAL.md) | Stack, architecture, data model, security, free tier limits, build plan |
| [CLAUDE.md](CLAUDE.md) | Rules Claude follows when working on this project |
