# Specification and precedence
Baseline: MASTER_PROMPT.md, preserved verbatim.
Explicit user decision on 2026-12-03: Fără cont, cu date locale și transfer manual prin backup.
This replaces cloud storage, account authentication, Supabase, automatic cross-device synchronization, profiles, RLS and multi-user authorization requirements. No backend or cloud credentials are required. No authentication is implemented. Device-local data is not protected from another person using the same browser profile.
All vehicle, dashboard, fluid, fuel, documents, maintenance, service, expenses, tires and deterministic assistant requirements remain in scope for the staged 1.0 release. Unknown fields remain empty. Optional Golf VI is never automatically seeded.
Phase 01 only: tooling, architectural boundaries, navigation, responsive empty shell, privacy/notification states, documentation and security strategy. No false CRUD or sync claims.

All remaining implementation phases and GitHub publication approved by user. The previous Phase 01-only implementation limit is superseded.
