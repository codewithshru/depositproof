# DepositProof: Technical

## 1. Stack
| Part | Choice | Why |
|---|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS | Static site, simple to host |
| Database, auth, storage | Supabase (Free) | One service for all three |
| Server logic | Postgres functions and Supabase Edge Functions | No separate server |
| Hosting | Vercel (Hobby, free) | Free subdomain; `vercel.json` sends every path to the app. Non-commercial use only |
| Sign-in | Google via Supabase Auth | Avoids sending email |
| PDF | The browser's "Save as PDF" print option | No library, no server cost |

```
Phone browser ── React app (Vercel)
                    ├── Supabase Auth      (tenant sign-in)
                    ├── Postgres with RLS  (tenant data)
                    ├── Storage, private   (photos)
                    └── Edge Function      (landlord access by share token)
```

## 2. Data model
| Table | Fields |
|---|---|
| properties | id, owner_id, nickname, address, move_in_date, deposit_amount |
| reports | id, property_id, type (move_in / move_out), share_token_hash, locked_at, created_at |
| rooms | id, property_id, name, position |
| entries | id, report_id, room_id, previous_entry_id, photo_path, tag, note, created_at |
| responses | id, entry_id, reviewer_name, status (agree / dispute), comment, created_at |

`previous_entry_id` links a move-out photo to its move-in photo.

## 3. Security rules
- Row Level Security on every table. A tenant reads and writes only their own rows.
- Grant table permissions explicitly in migrations; do not rely on defaults.
- The photo bucket is private. Photos are served with short-lived signed URLs.
- Share tokens are long and random; only their hash is stored. The tenant can revoke a link.
- The landlord has no direct database access. An Edge Function checks the token, returns that one report and accepts responses.
- Locked reports and their photos cannot be edited or deleted entry by entry. The tenant can delete a whole property and all its data.
- A landlord's first answer for a photo is final.
- Timestamps are set by the database, never by the phone.
- The service role key stays in Edge Function secrets, never in the frontend or the repository.

## 4. Photos
- Resize in the browser to at most 1600 px on the long side, JPEG, target 200 KB.
- Re-encoding through a canvas removes EXIF data, including location.
- Limit: 40 photos per report.

## 5. Free tier limits
Supabase figures checked by web search on 2026-12-23, mostly from third-party pages; Vercel on 2026-12-24. Confirm on the official pricing pages before relying on them.

| Service | Limit | Effect on us |
|---|---|---|
| Supabase database | 500 MB | Plenty for text rows |
| Supabase file storage | 1 GB | About 5,000 photos at 200 KB |
| Supabase egress | 5 GB a month | Load thumbnails lazily |
| Supabase active users | 50,000 a month | Not a concern |
| Supabase Edge Functions | 500,000 calls a month | Not a concern |
| Supabase projects | 2 active | Use one |
| Supabase idle | Pauses after 7 days | Restore from the dashboard before demos |
| Supabase backups | None on Free | Export the database regularly |
| Vercel data transfer | 100 GB a month | Not a concern; photos come from Supabase |
| Vercel over the limit | The account can be paused | Watch the usage page |
| Vercel use | Personal, non-commercial only | Charging users needs a paid plan or another host |

Storage runs out first: at 30 photos a report, 1 GB holds roughly 160 reports.

## 6. Build plan
| Phase | Delivers | Done when |
|---|---|---|
| 1. Setup | App, Supabase project, sign-in, deploy | A user can sign in on the live URL |
| 2. Records | Properties, rooms, entries, photo upload | A move-in report saves and reloads |
| 3. Sharing | Lock, share link, landlord responses | A landlord can respond without an account |
| 4. Move-out | Guided retake, comparison, PDF | The full flow works on a phone |
| 5. Polish | Empty and error states, delete data, privacy page | A new user finishes without help |

## 7. Tests that must pass
- One tenant cannot read another's data or photos.
- A wrong or revoked token returns nothing.
- A locked report cannot be changed.
- Upload works on a real phone over mobile data.
