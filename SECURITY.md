# Security policy

My Child Guide handles highly sensitive child and family information. Do not include real family data in bug reports, screenshots, test fixtures, or demo environments.

## Reporting a vulnerability

Use a private security channel with the project owner. Include the affected version, impact, minimal reproduction steps, and whether any real data may have been exposed. Do not open a public issue containing credentials, access tokens, signed URLs, family identifiers, or child information.

## Production security gates

- Complete an independent threat model and penetration test.
- Verify RLS with two-family cross-access tests and database advisors.
- Configure TLS, secret rotation, session revocation, rate limits, WAF rules, secure backups, and monitored audit logs.
- Add malware scanning and retention/deletion workflows for documents.
- Review every dependency and keep Next.js, React, Supabase clients, and the lockfile patched.
- Complete legal, privacy, accessibility, and clinical-safety review.

This repository is compliance-ready scaffolding, not evidence of regulatory compliance.
