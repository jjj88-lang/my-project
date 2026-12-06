# Privacy requirements

Last updated: 2026-12-06

**This is an engineering description, not legal advice, and it makes no claim of legal compliance.** The policies on the site are unreviewed drafts. A lawyer must review them, and the questions in the last section, before real families use the platform.

## Why this needs care

Most of the people this business serves are 14 to 18. Some families are outside the United States. The platform stores what a student would not want classmates, colleges or strangers to read: grades, scores, activities and unfinished essays. The founders are students themselves, with no compliance staff.

## What is collected, and why

| Data | Where it comes from | Why | Who can see it |
| --- | --- | --- | --- |
| Name, email, password hash, role, language, time zone | Sign-up | To run the account | The person; administrators |
| Birth date (students only) | Sign-up | To refuse under-13s and require a guardian for under-18s. Not shown anywhere else | Administrators |
| Parent's email (under-18 students) | Sign-up | To invite the guardian | Used once to send the invitation |
| Booking details: name, email, grade, country, language, topic, notes | Booking form | To prepare for the call | The mentor booked; administrators |
| Tasks, test scores, activities | Student or mentor | The work itself | Student, linked parents, assigned mentor, administrators |
| Essay drafts and versions | Student only | The work itself | Student and assigned mentor; parents **only if the student shares that essay** |
| Mentor feedback, session notes, progress reports, messages | Mentor, student, parent | The work itself | Student, linked parents, assigned mentor, administrators |
| Orders: package, amount, status, terms version accepted | Checkout | Accounting, refunds | Buyer; administrators |
| Consents: terms, privacy policy, guardian consent, with version and time | Sign-up, checkout, invitation | Proof of agreement | Administrators |
| Hashed IP address | Every form | Rate limiting and the audit log. The raw address is never stored | Nobody (a keyed hash) |
| Audit log | The system | Security investigations | Administrators |

**Not collected:** card numbers (Stripe holds them), Social Security numbers, immigration documents, home addresses, families' phone numbers, photographs of students, school transcripts as files, health information, family income. There are no file uploads. There are no analytics, advertising or tracking scripts and no third-party cookies.

**The founders' own details.** The site publishes, at the founders' request, one phone number and one cornell.edu address for each of them, with their school, program, test score and named honors. That is their choice about their own data and is the only personal contact information on the site. Nothing else from their résumés is published, and the résumés are not in this repository.

**Never do:** sell or share student data for marketing; use a student's essays, scores or results in marketing without written consent (a parent's, for a minor); train any model on student work; put student work into outside tools that keep it.

## Children and guardians

| Age | What the platform does |
| --- | --- |
| Under 13 | Cannot create an account. The check runs before anything is stored. A student booking a call who gives grade 8 or below is asked to have a parent book instead. A parent may contact us on the child's behalf |
| 13 to 17 | May create an account, but must give a parent's email (who is invited) or arrive through a parent's invitation. Cannot purchase |
| 18 and over | Ordinary account |

A parent sees a student's records only after an invitation is accepted by the person it was addressed to, with the box ticked. When the parent is the one accepting, that is recorded as guardian consent with the policy version and time.

**Open point:** a 13-to-17-year-old's account is usable as soon as it is created. The guardian is emailed, not asked first. Whether that is acceptable is a question for counsel (see below).

## Rights requests

- **Form:** `/legal/privacy-requests` (linked from the footer and the privacy policy). Access, correction, deletion or other. Requests appear under Dashboard → Admin → Privacy requests.
- **Access and portability:** a signed-in user can download their own records as JSON from Account settings (`/api/account/export`).
- **Correction:** users edit their own profile and work. Anything else, an administrator corrects by hand.
- **Deletion:** an administrator uses Admin → Privacy requests → Erase an account, after confirming the requester's identity by replying to the address on the account (for a minor, the parent's request is enough).

The site promises a response within 30 days.

### What erasing an account does

`src/server/erase.ts`, covered by tests:

- **Deleted:** the account, sign-in sessions, family links, mentor assignments; the student's tasks, essays with every version and all feedback, scores, activities, session notes, progress reports and message thread; messages the person wrote in other threads; their contact-form messages, newsletter subscription, pending invitations and the stored copies of emails sent to them.
- **Cancelled and blanked:** upcoming bookings are cancelled; the name, email, notes, country, grade and topic on all their bookings are removed.
- **Kept, without a name or email:** orders and enrollments, because accounting rules require payment records; the consents recorded with them; the audit log (ids and hashed addresses only). If the person bought something, their account row stays as a disabled placeholder named "Deleted account".
- **Kept as is:** the deletion request itself, as proof it was handled.
- **Not covered:** mentor and administrator accounts (refused); database backups, which expire on the provider's schedule; anything already sent by email; records at Stripe, which Stripe keeps under its own obligations.

## Retention

| Data | Kept for | How it is enforced |
| --- | --- | --- |
| Expired sign-in sessions | Until expiry | Deleted by the scheduled job |
| Used or expired reset and invitation tokens | 30 days after expiry | Scheduled job |
| Rate-limit counters | 2 days | Scheduled job |
| Stored copies of emails | 90 days | Scheduled job |
| Account and student work | While the account is active; erased within 30 days of a confirmed request | Manual (Admin → Erase) |
| Booking requests not tied to an account | 12 months after the call, then the name, email, notes, country, grade and topic are removed (the time-slot record stays) | Scheduled job |
| Contact-form messages | 12 months | Scheduled job |
| Accounts inactive after a student's application year ends | **Proposed: delete 12 months after the last session, after an email warning** | **Not automated yet** |
| Payment records | As tax and accounting rules require (commonly seven years in the U.S.; confirm with an accountant) | Kept |
| Audit log | 12 months | Scheduled job |

The scheduled job is `/api/cron/reminders`, which calls `runRetention()` in `src/server/retention.ts` (tested). **Retention only happens if that job is actually scheduled**; see `docs/DEPLOYMENT.md`. The periods match the "How long we keep it" section of the draft privacy policy; change both together. The one proposed row still needs founder and counsel approval, then implementation.

## Service providers

None are engaged yet. When they are, each one processes personal data and needs a data-processing agreement, and the privacy policy must name the categories: website hosting, database hosting, payment processing (Stripe), email delivery (Resend or another), video calls (whatever the mentors use). Choose U.S. regions. Keep the list current; the policy promises it on request.

## Questions for a lawyer before launch

1. **COPPA.** The service is aimed at high-school students and screens out under-13s by birth date. Is the age screen, and the grade-8 redirect on the booking form, sufficient? Grade 8 students are commonly 13 or 14.
2. **Minors' contracts and consent.** Can a 13-to-17-year-old's account be active before the guardian responds? Must the guardian accept first?
3. **State privacy laws** (California and others) and their thresholds. Probably below them at the start; confirm.
4. **International families.** Korean, Chinese and other residents' data will be stored in the U.S. What do Korea's PIPA, China's PIPL and the EU and UK GDPR require of a business this size that markets to those residents in their language? PIPL in particular has consent and cross-border transfer rules.
5. **FERPA.** The business is not a school, so FERPA probably does not apply directly. Confirm, and never describe the service as "FERPA compliant".
6. **Background checks and safeguarding.** Mentors are adults working one-to-one online with minors. What screening, supervision and reporting duties apply? Should sessions be recorded, and with whose consent?
7. **Retention periods** above, and how long payment records must be kept.
8. **Breach notification** duties by state and country.
9. **Testimonials and results**, once any exist: consent wording for minors.
10. **Permission to work.** Whether each founder may found, own and work for this business. For anyone on a student visa this needs an immigration attorney and the university's international student office before any work is done. See `docs/LAUNCH_CHECKLIST.md`, section 1.

## Engineering rules that follow from this

- New personal data fields need a reason written in this file.
- Nothing personal goes into logs, URLs, analytics events or error messages.
- New third-party scripts or services need a decision recorded in `docs/DECISION_LOG.md` and an update to the privacy and cookie policies.
- Demo data uses invented people only. Never copy production data to a preview.
