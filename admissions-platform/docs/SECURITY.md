# Security

Last updated: 2026-12-06

This platform holds information about minors: names, email addresses, birth dates, school grades, test scores, activity lists and essay drafts. This document says what protects that data today, what does not yet, and what to do when something goes wrong.

**Status: built and tested by the development team, reviewed once by an independent automated reviewer. Not penetration-tested. Not reviewed by a security professional or a lawyer.** Do both before real families use it.

## What an attacker would want

| Asset | Why it matters |
| --- | --- |
| Student records and essays | Sensitive, about minors, and valuable to a competitor or a bully |
| Accounts | A parent account sees a child's records and can buy; an administrator sees everything |
| Paid sessions | Obtaining sessions without paying |
| The founders' reputation | A defaced page or a leaked draft ends the business |

## Controls in place

### Accounts and sessions

- Passwords are hashed with scrypt and a per-password salt (`src/server/crypto.ts`). Minimum 10 characters. Comparison is constant-time.
- A session is a random 256-bit token. Only its SHA-256 hash is stored. The cookie is `HttpOnly`, `SameSite=Lax`, `Secure` in production, and lasts 30 days.
- Changing a password signs out every other browser. Disabling an account signs it out everywhere.
- Password-reset links are single use, expire after one hour, and using one invalidates the account's other reset links. The forgot-password form gives the same answer whether or not the address has an account.
- Sign-in is rate limited three ways: per address (20 per 15 minutes), per address and account (8), and per account (40).

### Who can see what

- One function, `can(viewer, relation, permission)` in `src/server/authz.ts`, holds the entire permission table and is unit-tested. Pages and actions call it and never repeat the logic.
- A denied request returns "not found" rather than "forbidden", and writes an audit entry.
- A parent sees a student only after a family invitation is accepted. An invitation works only for the email address and role it was sent to, shows the invitee who is asking and what that person will see, and needs a ticked box. A parent's acceptance is stored as guardian consent.
- Essay text is private to the student and their assigned mentor unless the student shares that essay with parents. Only the student account can write a version.
- Browser tests check that one family cannot open another family's records.

### Children

- Sign-up refuses anyone under 13 before anything is stored. The booking form sends a student who says they are in grade 8 or below to a parent.
- A student under 18 must give a parent's email address or arrive through a parent's invitation.
- Students under 18 cannot purchase.

### Input and output

- Every form is validated on the server with zod. The browser's validation is a convenience only.
- React escapes all output. The only raw HTML is structured data for search engines, serialized with `<` escaped, and one fixed inline script.
- No file uploads exist anywhere. Essays are text.
- Database access goes through Drizzle with bound parameters.

### Browser protections

Sent on every response (`next.config.ts`): Content-Security-Policy (`default-src 'self'`, no third-party origins, no framing, `form-action 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` (camera, microphone, location off), `Cross-Origin-Opener-Policy`, and HSTS in production. Pages load nothing from third parties: fonts are self-hosted and there are no analytics or advertising scripts.

Cross-site request forgery: Server Actions accept only same-origin POSTs (Next.js compares `Origin` with `Host`), and the session cookie is `SameSite=Lax`.

### Payments

- Card details never touch this application. Stripe's hosted checkout collects them.
- The price is looked up on the server from the package slug. A browser test confirms it cannot be changed from the client.
- The webhook verifies Stripe's signature, records each event id so a redelivery does nothing, and fulfils an order only when the provider, checkout session, amount and currency match the stored order.
- A full refund cancels the enrollment. A partial refund is logged for a person to handle.
- **Checkout fails closed.** A production build sells only with a live key, `ALLOW_LIVE_PAYMENTS=true` and approved prices. The demo checkout and Stripe test mode exist only on preview builds.

### Abuse limits

Stored in the database, so they hold across server instances: sign-up (10 per hour per address), booking (8 per hour per address, 4 per day per email), contact, newsletter and privacy forms (5 per hour), password reset (6 per hour per address, 3 per email), invitations (5 per day), messages (30 per hour), checkout (10 per hour), rescheduling (6 per hour per booking). Public forms also carry a hidden field that bots fill in.

The caller's address is read from the trusted end of `X-Forwarded-For` (see `TRUSTED_PROXY_HOPS` in `docs/DEPLOYMENT.md`) and stored only as a keyed hash.

### Secrets and logs

- Secrets come from environment variables. `.env*` files are ignored by git, and the repository contains no keys.
- A production build refuses to start without `APP_SECRET`.
- Test switches (`SEED_DEMO`, `DISABLE_RATE_LIMITS`, `INSECURE_COOKIES`) are ignored on production builds and whenever a real database is configured.
- `logError()` removes SQL parameters and quoted values before logging, because database drivers put emails, birth dates and essay text into error messages.
- The admin's stored copy of each email has sign-in, reset and invitation links removed on a live site.
- The audit log records sign-ins, failed sign-ins, denied access, administrator actions, family links, erasures and payment events, with ids and hashed addresses, never names or content.

### Deleting data

An administrator can erase a student's or parent's account from Dashboard → Admin → Privacy requests. See `docs/PRIVACY_REQUIREMENTS.md` for exactly what is removed and what is kept.

## Known gaps

These are real. Each is also listed in `docs/KNOWN_ISSUES.md`.

| Gap | Risk | What to do |
| --- | --- | --- |
| No email verification at sign-up | Someone can register with an address they do not own. They gain nothing from it (invitations need the emailed link), but the real owner cannot then register | Add a confirmation link before the account becomes active |
| No two-factor sign-in for administrators | One stolen founder password exposes every record | Add TOTP for mentor and admin accounts before launch |
| Sign-up says when an email is already registered | Reveals who has an account | Accept the trade-off or switch to an emailed "you already have an account" notice |
| Content-Security-Policy allows inline scripts | Weaker defence if an injection bug is ever introduced | Move to nonces; this makes every page render per request |
| Sessions last 30 days with no idle timeout | A forgotten shared computer stays signed in | Add an idle timeout for mentor and admin accounts |
| A minor's account works before the guardian accepts | The guardian is emailed, not asked first | Decide with counsel whether accounts must wait for the guardian |
| Booking manage links never expire | Anyone holding an old confirmation email can view that booking's page | Expire the link some days after the session |
| No way to create a mentor without administrator rights outside the demo, and no screen for it | Every real mentor account would be an administrator | Add a mentor-management screen before hiring anyone |
| Founders' personal phone numbers and university email addresses are in the HTML of every page (their instruction) | Address harvesting, spam, and messages that pretend to come from a founder | Before launch, replace them with a business number and a mailbox on the company's own domain, and set SPF, DKIM and DMARC on that domain |
| No automated dependency or secret scanning | A vulnerable package could go unnoticed | Turn on Dependabot and secret scanning in the GitHub repository |
| No penetration test, no professional review | Unknown unknowns | Commission one before taking payment |

`npm audit --omit=dev` reported 0 known vulnerabilities on 2026-12-06.

## If something goes wrong

1. **Contain.** Disable the affected account (Admin → Users). To sign everyone out, delete all rows in `sessions`. Rotate any exposed secret at its provider and in the host's settings.
2. **Preserve.** Export the audit log and the host's request logs for the period before changing anything else.
3. **Assess.** Which accounts, which data, for how long. The audit log shows sign-ins and denied access by account.
4. **Tell people.** If personal information was exposed, the families affected must be told promptly, and several U.S. states and other countries set legal deadlines for notice. **Call a lawyer the same day.** This document is not legal advice and the deadlines depend on where the families live.
5. **Fix and write it down.** Add a test that would have caught it. Record the incident in `docs/DECISION_LOG.md`.

Nobody is on call. Before launch the founders should agree who watches the contact inbox and the host's alerts, and how fast.

## Reporting a vulnerability

There is no security contact address yet. Create one (for example `security@` on the company domain) and publish it in `public/.well-known/security.txt` before launch.
