# Test plan
Phase 01: ESLint, TypeScript strict, production build, dependency audit, shell navigation/empty state and responsive browser checks when available. No vehicle calculation tests until calculations exist.
Later phases: unit tests for full-to-full intervals, integer money and Bucharest dates; Dexie integration tests for transaction rollback, migration, deletion and quota errors; Playwright CRUD, vehicle isolation, history, attachment, backup/restore and offline flows.
Responsive coverage: desktop 1440px, phone 390px and narrow 320px, keyboard, reduced motion and screen-reader labels. Physical iPhone install/offline behavior must be checked before claiming iPhone support verified.
Security: malicious import/attachments, XSS, export injection and no runtime external requests. Cloud cross-user tests no longer apply to local-only scope.
