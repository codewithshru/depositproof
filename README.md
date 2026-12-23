# DepositProof

**Don't lose your deposit when you move out.**

Tenants record the condition of a rented home at move-in, the landlord confirms it through a link, and both sides have the same dated record at move-out.

**Status:** phase 1 in progress. The app and sign-in code exist; Supabase setup and deployment are pending.

## Documents

| File | What it covers |
|---|---|
| [docs/PRODUCT.md](docs/PRODUCT.md) | Problem, users, features, screens, scope, validation |
| [docs/TECHNICAL.md](docs/TECHNICAL.md) | Stack, architecture, data model, security, free tier limits, build plan |
| [CLAUDE.md](CLAUDE.md) | Rules Claude follows when working on this project |

## Run it locally
1. `npm install`
2. Create a free project at https://supabase.com.
3. Copy `.env.example` to `.env` and add the project URL and publishable key.
4. In Supabase, open **Authentication → Sign In / Providers → Google** and enable it with a Google OAuth client ID and secret. Add the callback URL shown there to the Google client.
5. In **Authentication → URL Configuration**, set the Site URL to `http://localhost:5173` while developing.
6. `npm run dev`
