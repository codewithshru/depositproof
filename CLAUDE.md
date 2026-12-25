# CLAUDE.md

DepositProof: tenants record a rented home's condition with photos, landlords confirm through a link. Read `docs/PRODUCT.md` and `docs/TECHNICAL.md` before working.

## Hard rules
1. **Zero cost.** Use only free tiers. Never add a paid service, paid API, paid domain, or anything that needs a card. If a task seems to need one, stop and ask.
2. **No AI APIs** in the product.
3. **Easy to explain.** A first-time user must understand each screen without help. Use plain words, no jargon.
4. **Stay in scope.** Build only what `docs/PRODUCT.md` lists. Ask before adding features.
5. **Stick to the stack** in `docs/TECHNICAL.md`. Ask before changing it.
6. **No secrets in git.** Keys go in `.env` (ignored), Supabase secrets or Vercel environment variables. Commit a `.env.example` with names only.
7. **Hosting is Vercel Hobby (free), for non-commercial use only.** Ask before adding anything that charges users.

## How to work
- Follow the build phases in order; finish and check one before starting the next.
- Keep code simple. Prefer fewer files and dependencies.
- Design for phones first.
- Verify a change by running it before saying it works. Report failures honestly.
- Check current free tier limits before relying on them.
- Update the docs when a decision changes. Do not create more documentation files.
- Explain choices to the user in simple language.

## GitHub
- Account: **codewithshru** (https://github.com/codewithshru). Repository: `depositproof`.
- Before any push, run `gh auth status`. If needed, run `gh auth switch -u codewithshru`.
- Never push this project to any other account.
- Commit and push directly to `main` after each finished, working piece of work.
- Never force push.
- Keep the repository private unless the user asks to make it public.

## Progress so far (as of 2026-12-25)
Keep this section current after each finished piece of work.

### Done
- Docs written: `docs/PRODUCT.md`, `docs/TECHNICAL.md`, `README.md`.
- App set up (React, TypeScript, Vite, Tailwind) with Google sign-in code.
- Screens coded: home, my properties, add property, property and rooms, add entry, review and share, landlord view, comparison, privacy, not found.
- Features coded: photo resizing, 40 photo limit, share link and turning it off, move-out check, delete property, save as PDF through the browser's print.
- Database script `supabase/migrations/0001_init.sql` and Edge Function `supabase/functions/shared` written.
- Hosting switched from the earlier choice to Vercel (`vercel.json`; privacy page names Vercel).
- `npm run build` passes (checked 2026-12-25).
- Supabase set up (project `tlkggsbpcpfurxppfkkp`, Seoul): database script run, landlord function deployed as `swift-worker` with "Verify JWT" off and using the new secret key, Google sign-in turned on, local URLs set, `.env` created.
- A fake share token gets "Link not found" from the deployed function (checked 2026-12-25). The app starts locally.

### Not done
- (Done) On 2026-12-25 the user tested the features locally, including the share link, and reported that everything works.
- (Done) Deployed at https://depositproof-nu.vercel.app (each push to `main` redeploys); live address added in Supabase and Google.
- The tests in section 7 of `docs/TECHNICAL.md`, including a real phone upload.
- Ask 10 renters (section 10 of `docs/PRODUCT.md`) and competitor research.

### Next step
Test the live site on a real phone over mobile data.
