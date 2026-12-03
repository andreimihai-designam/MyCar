# Local data architecture
No PostgreSQL backend for the selected local-only architecture. IndexedDB with Dexie planned from Phase 02.
Stores: vehicles, odometer_logs, fluid_checks, fuel_logs, documents, maintenance_tasks, service_records, service_items, expenses, expense_categories, tire_sets, tire_checks, attachments, notifications, assistant_reports, user_settings, audit_logs. Profiles and sync queue omitted.
Records use UUID id, createdAt/updatedAt UTC ISO, schema version. Child records carry vehicleId; enforce relationships in validated transactional repository operations because IndexedDB has no SQL foreign keys. Index vehicleId and relevant dates/parent links.
Money uses integer bani, liters use scaled integers, rounding occurs at documented boundaries. Unique source identifiers prevent duplicate linked expenses. Attachments store Blob and metadata locally. Archive preserves history; deletion requires reviewed cascade and confirmation. Versioned Dexie migrations must preserve existing data.
No database is created during Phase 01.
