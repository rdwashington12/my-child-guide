# My Child Guide

> “We don’t track autism. We help you understand and support your child.”

My Child Guide is a polished, parent-first MVP for families supporting autistic children, initially focused on ages 2–8. It brings daily observations, personalized supports, routines, practical goals, records, and caregiver coordination into one calm guide.

The product does **not** diagnose autism, measure severity, recommend treatment, change medication, provide crisis counseling, or replace qualified professionals.

## What works in this MVP

- Five-area responsive app shell: Today, Log, Insights, Plan, and Team
- Supportive five-step onboarding that does not require a diagnosis
- One-tap quick logs with shared/private visibility
- Neutral challenging-moment observations centered on communication and support needs
- Personalized, offline-cached **Support Me Now** plan
- Shareable, section-controlled, print-to-PDF child guide
- Reusable visual routines with completion state and first–then supports
- Practical goals with support-level progress updates and celebrations
- Rules-based possible-pattern insights with evidence, thresholds, date ranges, dismissal, and non-causation language
- Care-team roles, permission controls, invitations, shared activity, and handoffs
- Searchable records, simulated private document upload/download, reminders, appointments, and parent-filtered reports
- Local demo persistence with realistic fictional data
- Supabase Auth/SSR, PostgreSQL, RLS, private Storage, and signed-URL integration points
- PWA manifest, production service worker, accessible focus states, reduced-motion support, large touch targets, and print layouts
- Mock AI service contract with explicit safeguards and mandatory parent review

## Quick start

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and choose **Explore the demo**. Demo data uses fictional people and persists in this browser with `localStorage`. Use **Settings → Reset demo data** to restore it.

No Supabase account is required for demo mode.

## Connect Supabase

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Add the Project URL and **publishable** key. Never expose a secret or `service_role` key in a `NEXT_PUBLIC_` variable.
4. Apply `supabase/migrations/20260713225355_initial_schema.sql` with the Supabase CLI or dashboard after reviewing it for your environment.
5. Configure email templates and redirect URLs to include `/auth/callback`.
6. Replace the demo store adapter with `SupabaseFamilyDataService` for the flows you want to enable first.

The migration was created with Supabase CLI 2.109.1. It explicitly grants authenticated Data API access because new SQL-created tables may not be automatically exposed, then relies on RLS for row authorization.

## Architecture

```text
Next.js App Router
├── Accessible client UI and forms
├── App store + demo repository (local persistence)
├── Domain services
│   ├── insight rules
│   ├── role/permission checks
│   ├── report filtering
│   └── provider-neutral AI interface
└── Supabase adapter
    ├── cookie-based SSR Auth via @supabase/ssr
    ├── PostgreSQL family-scoped records
    ├── RLS authorization on every exposed table
    └── private Storage + short-lived signed URLs
```

The app intentionally separates UI state, domain rules, and persistence adapters so the same backend contract can later support React Native. Supabase clients are initialized lazily so builds do not require runtime credentials.

Authenticated routes must remain dynamic and must validate authorization in server code or RLS. `proxy.ts` refreshes Supabase cookies, applies no-cache headers supplied by `@supabase/ssr`, and is **not** treated as the sole authorization gate.

## Data model

The migration includes:

- Identity and tenancy: `users`, `families`, `family_members`, `invitations`, `consent_records`
- Child guide: `children`, `child_profiles`, `communication_preferences`, `sensory_preferences`, `support_strategies`, `safety_plans`
- Observations: `daily_logs`, `event_logs`, and separately protected `private_notes`
- Planning: `routines`, `routine_steps`, `goals`, `goal_updates`
- Coordination: `care_team_members`, `handoff_reports`, `appointments`, `reminders`
- Records: `documents`, `medications`, `generated_reports`
- Accountability: `audit_events`

Every family-scoped row includes `family_id`. Private parent notes are stored in a separate table because row-level security cannot safely hide one sensitive column while returning the rest of a row.

## Security and privacy design

- RLS is enabled on every table in the exposed `public` schema.
- Authorization derives from immutable membership rows—not user-editable JWT metadata.
- Owner/co-parent-only notes have dedicated RLS policies.
- UPDATE policies include both `USING` and `WITH CHECK`; corresponding SELECT policies are present.
- RLS helper functions live in a non-exposed `private` schema, validate `auth.uid()`, have fixed empty search paths, revoke `PUBLIC` execution, and grant only `authenticated` execution.
- The Storage bucket is private, MIME/size restricted, family-path scoped, and supports signed URLs. Upserts require SELECT, INSERT, and UPDATE policies.
- The browser receives only the publishable key. The service-role key is never required by the client.
- Auth responses that update cookies receive private/no-store headers from current `@supabase/ssr` behavior.
- Documents are private by default; sharing is explicit.
- The interface includes no advertising pixels or analytics trackers.
- Sensitive changes are modeled for audit history.
- Production should use TLS, secret rotation, short-lived signed URLs, session revocation on account deletion, encrypted backups, incident response, dependency monitoring, and access reviews.

### Compliance readiness—not a compliance claim

This MVP is **not claimed to be HIPAA, COPPA, FERPA, or other regulatory compliant**. Technical controls alone cannot establish compliance. Before production, qualified legal, privacy, clinical-safety, accessibility, and security professionals must review data classification, consent and parental authority, contracts and subprocessors, breach procedures, retention/deletion, cross-border transfers, school/provider workflows, age-related obligations, and operational practices.

## AI safeguards

The base app does not require an AI provider. `MockAiService` demonstrates a future-safe contract for summaries, appointment questions, handoffs, visual schedules, social-story drafts, plain-language reports, and strategy retrieval.

Any production AI integration must:

- use only data the current user is authorized to access;
- minimize request data and retention;
- never diagnose or recommend medication/treatment;
- never claim causation or provide crisis counseling;
- clearly label generated content;
- require parent review before saving or sharing;
- never train on family data without separate, explicit, legally reviewed consent.

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The unit suite covers insight thresholds, permissions, validation, report filtering, private/shared notes, and onboarding. Playwright exercises the primary parent journey at desktop and mobile viewports.

`supabase/tests/rls_cross_family.sql` is a two-user PostgreSQL integration test that proves one family cannot select or insert records in another family. Run it with `supabase test db` while the local Supabase stack is running.

## Significant assumptions

- Demo mode is intentionally local-first so the complete MVP is reviewable without credentials.
- Demo document upload persists metadata, not file bytes. Production file bytes go to the private Supabase bucket.
- Voice notes and photo evidence show clear affordances, but media capture requires production storage and consent work before enablement.
- Notifications, real email invitations, comments, and read receipts are simulated until transactional delivery and audit services are connected.
- Print-to-PDF is the initial report export path.
- Medication is confirmation/documentation only; the product makes no dosing or treatment recommendations.

## Known limitations

- The Supabase repository contains representative implementations for logs and documents; mapping the full UI store to live database rows is the largest remaining integration task.
- Local PWA caching begins only in a production build, not `next dev`.
- The demo does not encrypt browser storage and therefore must never be used with real family information.
- Offline sync conflict resolution, antivirus scanning, OCR, media transcoding, delivery retries, and signed share-link revocation are not yet implemented.
- Account deletion is a reviewed UX state, not a destructive production workflow.

## Recommended next phase

1. Connect the full Supabase repository and complete authenticated account/family provisioning in one transaction.
2. Add RLS integration tests with two real test users and separate families; run Supabase database advisors in CI.
3. Implement private document upload, malware scanning, retention controls, and revocable share links.
4. Add audited invitation delivery, comments, read receipts, push reminders, and two-household handoff rules.
5. Complete formal WCAG 2.2 AA testing with assistive technology and parents/caregivers.
6. Run threat modeling, privacy impact assessment, clinical-safety review, and jurisdiction-specific legal review before any real-family pilot.
