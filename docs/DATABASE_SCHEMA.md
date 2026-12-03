# Schema locală — versiunea 1

IndexedDB/Dexie, fără PostgreSQL sau server. Colecții separate: vehicles, odometer_logs, fluid_checks, fuel_logs, documents, maintenance_tasks, service_records, expenses, expense_categories, tire_sets, tire_checks, tire_events, budgets, fuel_estimates, attachments, settings, audit_logs.

Entități: UUID, vehicleId, createdAt/updatedAt UTC ISO, revision, data validat pe tip. Vehiculele au arhivare. Cheltuielile generate au source de forma colecție:UUID, păstrat unic tranzacțional. Operațiunile de întreținere păstrează baseline pentru recalculare după editarea/ștergerea intervențiilor.

Indexuri: id, vehicleId, source, updatedAt; atașamente după vehicleId și recordId; audit după dată. Relațiile sunt verificate la scriere și import. Ștergerea vehiculului elimină doar datele dependente de UUID-ul lui, într-o singură tranzacție. Seturile cu inspecții sunt protejate pentru păstrarea istoricului.

Piesele și manopera sunt câmpuri ale intervenției, nu un serviciu sau o bază externă. Tabelele de profiluri, conturi și sincronizare din prompt nu se aplică arhitecturii locale aprobate.

Atașamente: metadate + conținut data URL base64 în IndexedDB; max. 5 MB. Aceeași reprezentare permite transferul într-un singur backup JSON versionat.

Orice modificare viitoare a schemei trebuie să adauge o versiune Dexie și o migrare nedistructivă; backupul incompatibil trebuie respins explicit.
