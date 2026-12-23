# DepositProof: Product

## 1. Problem
When a tenant moves out, the landlord may deduct money for damage. The tenant says it was already there. Neither side has an agreed record, so the person holding the deposit usually decides.

## 2. Solution
A shared, dated record of the home's condition, made at move-in and checked again at move-out.

**One-line pitch:** Don't lose your deposit when you move out.

## 3. Users
| User | Wants | Account |
|---|---|---|
| Tenant (primary) | Proof that protects the deposit | Signs in with Google |
| Landlord (secondary) | A fair record, with no effort | None; opens a link |

## 4. User flow
**Move-in**
1. Tenant signs in and adds a property: nickname, address, move-in date, deposit amount (optional).
2. Tenant adds rooms from a list, or types a custom name.
3. For each issue or area, the tenant takes a photo, taps a tag and optionally types a note.
4. Tenant reviews the report and shares the link. The report then locks.
5. Landlord opens the link, enters their name, and marks each entry **Agree** or **Dispute** (with a comment).

**Move-out**

6. Tenant starts the move-out check. Each old photo is shown while the new one is taken, to match the angle.
7. The app shows before and after side by side.
8. Both can view it through the link; the tenant can download a PDF.

## 5. Tags
Scratch, Crack, Stain, Broken, Damp, Missing, Working fine, Other.

## 6. Screens
1. Home: pitch and sign-in
2. My properties
3. Add property
4. Room list
5. Add entry (camera, tag, note)
6. Review and share
7. Landlord view
8. Before and after comparison

## 7. Scope
**In the first version:** everything in sections 4 to 6.

**Not in the first version:** AI damage detection, payments, chat, native mobile apps, video, rent tracking, multiple tenants per property, languages other than English.

## 8. Writing for users
- Use everyday words: "photo", "room", "share link", "agree".
- One main action per screen.
- Say what happens next before a step that cannot be undone, such as sharing.
- Design for a phone first.

## 9. What we do not claim
- The report is a record, not a legal document or legal advice.
- "Agree" means the person holding the link agreed. The app does not verify their identity.
- A tag or note is the author's own statement.
- With no landlord response, the report shows "Not reviewed". It is weaker proof, but still dated photos.

## 10. Validation (before or during the build)
Ask 10 renters:
1. Have you ever lost part of a deposit, or argued about it?
2. Would you spend 10 minutes at move-in recording photos?
3. Would your landlord open a link and respond?

**Go signal:** at least 6 of 10 say yes to question 2. This is a chosen threshold, not a research finding.

**Not yet done:** competitor research.

## 11. Success measures for the first version
- Reports created
- Share of reports shared with a landlord
- Share of shared reports that get a landlord response

## 12. Possible income later (not part of this project's build)
A per-report fee or a plan for PG and hostel owners. Any payment feature needs a fresh decision, since it may involve fees.
