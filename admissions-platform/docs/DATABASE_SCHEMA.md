# Database schema

Last updated: 2026-12-06 · Source of truth: `src/server/db/schema.ts` · Migrations: `drizzle/`

Postgres 15+ in staging and production; embedded PGlite for local work and tests. All ids are UUIDs, all timestamps are `timestamptz`.

Change the schema by editing `schema.ts`, then run `npm run db:generate` (writes a migration) and `npm run db:migrate`. The embedded database applies migrations automatically on start.

## Tables

### People and access

| Table | Purpose | Notes |
| --- | --- | --- |
| `users` | One row per account | `role` is `student`, `parent` or `mentor`; `is_admin` marks administrators. `birth_date` is kept for students only, to decide whether a guardian is required. `status` can be `disabled`. |
| `sessions` | Signed-in browsers | Stores the SHA-256 of the cookie value, never the token itself. 30-day expiry. |
| `auth_tokens` | Password-reset and family-invite links | Hashed, single use (`used_at`), expiring. |
| `family_links` | Parent ↔ student | Composite primary key. Created only when an invitation is accepted. |
| `mentor_assignments` | Mentor ↔ student | Composite primary key. Created by an administrator. |
| `consents` | Record of accepting terms, privacy policy, guardian consent | Policy version, time, hashed IP. |

### Booking

| Table | Purpose | Notes |
| --- | --- | --- |
| `availability_rules` | A mentor's weekly open hours | Minutes from midnight in the mentor's time zone. |
| `bookings` | Consultations and paid sessions | Partial unique index `bookings_mentor_slot_uq` on `(mentor_id, starts_at)` where `status = 'confirmed'`. `manage_token_hash` lets guests reschedule or cancel. `enrollment_id` ties a paid session to its allowance. |

### Payments

| Table | Purpose | Notes |
| --- | --- | --- |
| `orders` | One purchase attempt | Amount is copied from `src/data/pricing.ts` on the server. Stores the terms version accepted. `provider` is `stripe` or `demo`. No card data is ever stored. |
| `enrollments` | Sessions a student is entitled to | One per paid order (`order_id` unique makes fulfilment idempotent). |
| `webhook_events` | Stripe event ids already processed | Prevents double fulfilment on redelivery. |

### Student workspace

| Table | Purpose | Notes |
| --- | --- | --- |
| `tasks` | To-do items | Created by student or mentor. |
| `essays` | An essay and its sharing setting | `shared_with_parents` defaults to `false`. |
| `essay_versions` | Numbered drafts | `created_by_id` must be the owning student (enforced in the action and tested). Unique on `(essay_id, version)`. |
| `essay_feedback` | Mentor comments on a version | |
| `test_scores` | Official and practice scores | |
| `activities` | Activity list | |
| `session_notes` | Mentor summary after each session | Visible to student and parents. |
| `progress_reports` | Periodic written reports | Visible to student and parents. |
| `messages` | One thread per student | Student, linked parents, assigned mentors, administrators. |

### Site operations

| Table | Purpose |
| --- | --- |
| `contact_messages` | Contact form submissions |
| `newsletter_subscribers` | Double opt-in list (`pending` → `confirmed` → `unsubscribed`) |
| `privacy_requests` | Access, correction and deletion requests |
| `email_outbox` | Every email the system produced, with status `sent`, `failed` or `logged` (no provider configured) |
| `audit_logs` | Who did what: sign-ins, denied access, admin actions, payments. Stores a keyed hash of the IP address, not the address. |
| `rate_limits` | Fixed-window counters for sign-in, signup, booking, contact and similar |

## Deleting data

Deleting a `users` row cascades to that user's sessions, tokens, family links, mentor assignments, tasks, essays (and versions and feedback), scores, activities, notes, reports, messages and consents. Bookings and orders keep their row with the user reference set to null, because the business needs the financial and scheduling record; the booking still contains the name and email typed into the form, so a full erasure must also clear those fields. There is no self-service "delete my account" button yet: requests arrive through the privacy-request form and are handled by an administrator (see `docs/KNOWN_ISSUES.md`).

## Retention

No automatic retention jobs exist yet. `docs/PRIVACY_REQUIREMENTS.md` proposes a schedule for the founders and counsel to approve.

## Demo data

With `SEED_DEMO=1` and an empty embedded database, the app creates three mentor accounts, weekly availability, one demo parent and one demo student. Demo accounts share a published password and exist only for previews and tests. Never set `SEED_DEMO` on a database that holds real people.
