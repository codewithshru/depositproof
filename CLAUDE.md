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
