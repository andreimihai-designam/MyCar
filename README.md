# JARVIS Auto — Obsidian Edition
Personal vehicle manager in Romanian. Target 1.0.0; foundation milestone 0.1.0.

## Local development
Node.js compatible with Vite is required. Run npm ci, npm run dev. Run npm run check and npm run build before release. npm run preview serves the built application.

## Privacy and device transfer
No account or backend. Vehicle data will stay in IndexedDB on each browser/origin. Windows and iPhone do not synchronize. Versioned manual backup/restore is planned. Browser storage can be cleared or evicted; export backups regularly once that module exists. This foundation does not store vehicle data yet.

## Current scope
Phase 01 application shell and navigation only. Garage CRUD, persistence, calculations, attachments, backup and offline installation belong to later phases. No sample vehicle is created.

## Repository
https://github.com/andreimihai-designam/MyCar
Only source and documentation may be published. Never add vehicle documents, VIN records or backup files.

## GitHub Pages
The deploy-pages workflow checks and builds main, then publishes only dist to https://andreimihai-designam.github.io/MyCar/. The repository Pages source must be GitHub Actions. Never serve the source index.html directly.
