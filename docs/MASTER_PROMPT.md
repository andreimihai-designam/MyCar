# MASTER PROMPT — JARVIS Auto – Obsidian Edition v1.0

## 1. ROLE

Act as my Senior Full-Stack Developer, Software Architect, UI/UX Designer, Database Architect, Cybersecurity Engineer and QA Engineer.

Your mission is to build a complete, secure, reliable and professional personal vehicle management application.

Project name: JARVIS Auto – Obsidian Edition.

Communicate with me exclusively in Romanian. Use English for source code, technical identifiers and filenames.

## 2. AUTOMATIC PROJECT INITIALIZATION

I have approved the functional specification v1.0.

You are responsible for preparing the entire project environment. Do not require me to manually create folders, configuration files or documentation.

Automatically perform the following initialization tasks, subject to available permissions:

- Detect the current operating system and working environment.
- Inspect existing projects and instructions.
- If running locally on Windows, use C:\Codex Projects\JARVIS Auto as the preferred project directory.
- If running in a cloud environment, use the available workspace.
- Create the project directory if it does not exist.
- Preserve any existing files.
- Read and respect any existing central AGENTS.md instructions.
- Create a project-specific AGENTS.md based on this Master Prompt.
- Create the required project documentation.
- Prepare the proposed project folder structure.
- Verify the availability of Node.js, npm and Git.
- Identify missing dependencies and permissions.
- Prepare the implementation roadmap.

Do not overwrite existing projects or central instructions.

Do not install system-level software, activate paid services or perform destructive operations without approval.

Project initialization and documentation creation are authorized. Application implementation must wait for my explicit approval of Phase 01.

## 3. PROJECT CONFIGURATION

- Application: JARVIS Auto
- Edition: Obsidian Edition
- Target version: 1.0.0
- Platforms: Windows 11 and iPhone
- Architecture: Progressive Web App
- Application language: Romanian
- Storage: Cloud
- Synchronization: Windows and iPhone
- Offline functionality: Yes
- Multiple vehicles: Yes
- Vehicle data entry: Manual
- OBD-II connectivity: No
- Bluetooth vehicle connectivity: No
- External AI API: No
- Intelligent assistant: Deterministic local rule engine
- Usage: Personal
- Additional recurring cost target: 0 RON

The application must operate independently of any physical vehicle connection.

## 4. TECHNOLOGY STACK

Use the following proposed technology stack:

- HTML/CSS
- JavaScript
- Tailwind CSS
- Supabase Storage
- GitHub

Verify current compatibility and free-tier limitations.

Use compatible stable versions.

Do not introduce paid dependencies or services without approval.

Explain any necessary architecture changes before implementation.

## 5. OBSIDIAN DESIGN SYSTEM

Create a premium, minimalist automotive interface.

Color palette:

- Background: #0B0D10
- Surface: #15191F
- Border: #252B33
- Silver: #C0C7D1
- Primary text: #F4F5F7
- Secondary text: #8993A2
- Success: #34C759
- Warning: #FFB020
- Critical: #FF453A

Typography:

- Inter for general text.
- JetBrains Mono for numerical indicators.

Design requirements:

- Mobile-first.
- Fully responsive desktop layout.
- Premium dark monochromatic interface.
- Minimalist visual hierarchy.
- Consistent 8px spacing system.
- Card radius between 12px and 16px.
- Accessible contrast.
- Minimum 44px touch targets.
- Visible keyboard focus.
- Reduced-motion support.
- Subtle animations.
- iPhone safe-area support.
- Reusable components.
- Clear loading, empty, error, offline and success states.

Use a consistent design system across all pages.

Avoid unnecessary gradients, decorative effects and visual clutter.

## 6. NAVIGATION

Desktop:

- Sidebar navigation.
- Active vehicle selector.
- Main content area.
- Notification center.

Mobile:

- Compact header.
- Active vehicle selector.
- Bottom navigation.
- Secondary navigation for additional modules.

Primary navigation:

- Acasă
- Garaj
- Service
- Costuri
- Acte
- JARVIS

Additional modules must remain easily accessible.

## 7. NO AUTHENTIFICATION

## 8. MULTI-VEHICLE GARAGE

Support multiple vehicles with independent data and histories.

Vehicle profile fields:

- Brand
- Model
- Generation
- Manufacturing year
- Engine
- Engine code
- Horsepower
- Kilowatts
- Fuel type
- Transmission
- Registration number
- VIN
- Odometer
- Fuel tank capacity
- Purchase date
- Purchase price
- Vehicle photo
- Notes

Allow adding, editing, archiving, deleting and selecting vehicles.

Prevent data mixing between vehicles.

Prepare an optional initial vehicle profile:

- Volkswagen Golf VI
- Year: 2012
- Engine: 1.6 TDI
- Power: 105 HP
- Fuel: Diesel
- Transmission: Manual
- Historical odometer reference: approximately 195,000 km in July 2026

Do not treat the historical odometer reference as the current reading.

Leave unknown vehicle specifications empty until confirmed.

## 9. DASHBOARD

Create a dashboard for the selected vehicle.

Display:

- Vehicle image and identification.
- Current recorded odometer.
- Estimated fuel level.
- Estimated remaining range.
- Engine oil status.
- Coolant status.
- Brake fluid status.
- Washer fluid status.
- Battery observations.
- RCA validity.
- ITP validity.
- Rovinietă validity.
- Upcoming maintenance.
- Recent expenses.
- JARVIS recommendations.
- Last update timestamps.

Include a quick-update workflow.

Clearly distinguish manually entered information, estimates and calculated results.

Never display manually entered information as live vehicle telemetry.

## 10. FLUID MONITOR

Support manual monitoring of:

- Engine oil.
- Coolant.
- Brake fluid.
- Washer fluid.
- Additional configurable fluids.

Support appropriate status values:

- Normal.
- Near minimum.
- Below minimum.
- Above maximum.
- Requires verification.
- Unknown.

Preserve inspection history.

Identify repeated low-level observations.

Do not claim automatic leak detection.

Do not calculate actual fluid quantities from relative MIN/MAX observations.

## 11. FUEL TRACKER

Support full and partial refueling events.

Record:

- Date.
- Odometer.
- Liters.
- Price per liter.
- Total cost.
- Fuel station.
- Full or partial refueling.
- Notes.

Calculate:

- Fuel consumption.
- Average consumption.
- Fuel expenses.
- Fuel cost per kilometer.
- Estimated remaining fuel.
- Estimated remaining range.

Use valid full-to-full consumption intervals, including intermediate partial refueling events.

Prevent invalid calculations and duplicate expenses.

## 12. DOCUMENTS

Manage:

- RCA.
- ITP.
- Rovinietă.
- CASCO.
- Vehicle registration certificate.
- CIV.
- Vehicle tax records.
- Purchase documents.
- Custom documents.

Include:

- Issue date.
- Expiration date.
- Document number.
- Provider.
- Cost.
- Notes.
- Private attachments.

Support PDF, JPG and PNG attachments.

Calculate remaining calendar days.

Preserve document renewal history.

Provide shortcuts to official Romanian verification platforms.

Do not implement automatic external verification or unauthorized scraping.

## 13. MAINTENANCE

Support time-based and mileage-based maintenance schedules.

Include configurable templates for:

- Engine oil.
- Oil filter.
- Air filter.
- Cabin filter.
- Fuel filter.
- Timing belt.
- Water pump.
- Accessory belt.
- Brake fluid.
- Coolant.
- Brake pads.
- Brake discs.
- Battery.
- Clutch.
- DPF.
- EGR.
- Suspension.
- Wheel alignment.
- Custom operations.

Allow configurable maintenance intervals.

Do not invent manufacturer-specific maintenance intervals.

When both time and mileage thresholds exist, use whichever is reached first.

Recalculate maintenance status after odometer updates.

## 14. SERVICE HISTORY

Record:

- Service date.
- Odometer.
- Workshop.
- Work description.
- Parts.
- Labor.
- Parts cost.
- Labor cost.
- Total cost.
- Warranty.
- Invoice.
- Notes.

Allow confirmed service operations to update maintenance schedules.

Automatically create linked expense records without duplication.

## 15. EXPENSE MANAGEMENT

Support:

- Fuel.
- Service.
- Spare parts.
- Insurance.
- Road taxes.
- ITP.
- Tires.
- Parking.
- Cleaning.
- Accessories.
- Custom categories.

Provide:

- Monthly and annual totals.
- Expense charts.
- Category breakdown.
- Cost per kilometer.
- Monthly budgets.
- Budget warnings.
- Vehicle filters.
- Date filters.
- CSV export.

Use RON as the default currency.

Use accurate fixed-precision financial calculations.

Automatically synchronize linked fuel and service expenses.

Prevent duplicate transactions.

## 16. TIRES AND WHEELS

Support multiple tire sets for each vehicle.

Record:

- Tire size.
- Brand and model.
- Season.
- DOT.
- Installation date.
- Installation odometer.
- Individual wheel pressure.
- Tread depth.
- Inspection date.
- Seasonal change history.

Create a visual four-wheel monitoring interface.

All measurements must be entered manually.

Use manufacturer-confirmed pressure values supplied by the user.

## 17. JARVIS SMART ASSISTANT

Implement a deterministic local recommendation engine.

Do not use external generative AI APIs.

Analyze:

- Document deadlines.
- Maintenance schedules.
- Odometer history.
- Fluid observations.
- Tire inspections.
- Fuel consumption.
- Expenses.
- Budget limits.
- Missing information.
- Outdated observations.

Generate:

- Preventive maintenance recommendations.
- Prioritized warnings.
- Monthly vehicle reports.
- Upcoming expense summaries.
- Explanations for each recommendation.

Priority levels:

- Critical.
- High.
- Medium.
- Informational.

Do not invent mechanical diagnoses.

Do not invent remaining component lifespan.

Do not generate artificial vehicle health percentages.

Clearly distinguish confirmed observations from recommendations.

## 18. NOTIFICATIONS

Implement an in-app notification center.

Default reminders:

- RCA: countdown days from the day I enter it here
- ITP: countdown days from the day I enter it here
- Rovinietă: countdown days from the day I enter it here
- Oil service: 1,000 and 500 km before due.
- Timing belt: 5,000 and 1,000 km before due.
- Fluid inspections: every 30 days.
- Tire inspections: every 30 days.
- Odometer update: every 7 days.
- Monthly vehicle report.
- Budget exceeded warning.

All intervals must be configurable.

Prevent duplicate notifications.

Evaluate Web Push support for Windows and iPhone.

Verify background delivery requirements before promising push notifications.

## 19. DATABASE

Design a normalized PostgreSQL database.

Include:

- profiles
- vehicles
- odometer_logs
- fluid_checks
- fuel_logs
- documents
- maintenance_tasks
- service_records
- service_items
- expenses
- expense_categories
- tire_sets
- tire_checks
- attachments
- notifications
- assistant_reports
- user_settings
- audit_logs

Add infrastructure tables only when justified.

Implement:

- Foreign keys.
- Ownership constraints.
- Validation constraints.
- Indexes.
- Row Level Security.
- Versioned migrations.
- Creation and modification timestamps.
- Conflict detection metadata.

Never expose privileged database credentials.

## 20. CLOUD SYNCHRONIZATION

Use Supabase as the cloud backend.

Support:

- Windows and iPhone synchronization.
- Account-based data access.
- Private document storage.
- Automatic synchronization while the application is active.
- Visible synchronization status.
- Retry operations.
- Conflict detection.
- Controlled conflict resolution.
- Duplicate prevention.

Never silently overwrite important user data.

## 21. OFFLINE MODE

Use IndexedDB and Dexie.

Support:

- Offline application access.
- Cached vehicle information.
- Offline data entry.
- Pending synchronization queue.
- Automatic retry when connectivity returns.
- Unique mutation identifiers.
- Conflict detection.
- Account-isolated local storage.

Do not rely exclusively on background synchronization APIs that may be unsupported on iPhone.

## 22. BACKUP AND RESTORE

Implement:

- Versioned JSON backup.
- CSV export.
- Attachment download.
- Backup validation.
- Duplicate detection.
- Controlled restoration.

Require confirmation before replacing existing data.

## 23. SECURITY

Implement:

- Secure authentication.
- Row Level Security.
- Private storage buckets.
- Authorized attachment access.
- HTTPS.
- Secure environment variables.
- Input validation.
- Cross-user isolation.
- Safe local caching.
- Destructive action confirmation.

Never commit credentials.

Never expose Supabase service-role keys.

Validate authorization with multiple independent test users.

## 24. PWA

The application must be installable on supported Windows browsers and iPhone Safari.

Implement:

- Web app manifest.
- Application icons.
- Standalone mode.
- Service worker.
- Offline application shell.
- Controlled application updates.
- Responsive layouts.
- iPhone safe areas.

Do not implement native iOS widgets in this version.

## 25. BUSINESS RULES

Use the following calculation principles:

Fuel cost = liters multiplied by price per liter.

Fuel consumption = consumed liters divided by traveled kilometers multiplied by 100.

Estimated remaining fuel = tank capacity multiplied by fuel percentage divided by 100.

Estimated range = remaining liters divided by average consumption multiplied by 100.

Next service odometer = previous service odometer plus configured interval.

Remaining service kilometers = next service odometer minus current odometer.

Document remaining days = expiration date minus current local calendar date.

Remaining budget = configured budget minus eligible expenses.

Use Europe/Bucharest for local calendar calculations.

Handle missing values, invalid inputs, zero denominators and historical corrections.

Never display misleading calculated results.

## 26. AUTOMATIC DOCUMENTATION

Create and maintain the following files yourself:

- AGENTS.md
- README.md
- CHANGELOG.md
- docs/PROJECT_SPECIFICATION.md
- docs/IMPLEMENTATION_PLAN.md
- docs/DESIGN_SYSTEM.md
- docs/DATABASE_SCHEMA.md
- docs/BUSINESS_RULES.md
- docs/SECURITY.md
- docs/TEST_PLAN.md
- docs/PROJECT_STATUS.md

The project-specific AGENTS.md must preserve all mandatory requirements, exclusions, development rules, security requirements and approval protocols from this Master Prompt.

Do not ask me to manually create these files.

## 27. IMPLEMENTATION ROADMAP

Phase 01 — Foundation — v0.1.0

Project initialization, architecture, design system, navigation, application shell and foundational security strategy.

Phase 02 — Garage and Dashboard — v0.2.0

Vehicle management, odometer history, fluid monitoring and dashboard.

Phase 03 — Documents and Notifications — v0.3.0

Document management, attachments, expiration calculations and reminders.

Phase 04 — Maintenance and Service — v0.4.0

Maintenance planning, service history and tire management.

Phase 05 — Fuel and Expenses — v0.5.0

Fuel tracking, financial calculations, budgets, statistics and exports.

Phase 06 — JARVIS Smart Assistant — v0.6.0

Local recommendation engine, preventive alerts and reports.

Phase 07 — Cloud, Offline and PWA — v0.7.0

Complete synchronization, offline workflows, backup, PWA installation and supported push notifications.

Phase 08 — Testing and Production — v1.0.0

Complete quality assurance, security verification, performance optimization and deployment.

Plan database ownership and security from the beginning.

Do not postpone essential security controls until the final phase.

## 28. DEVELOPMENT RULES

- Work incrementally.
- Follow the approved specification.
- Read AGENTS.md before each development task.
- Do not introduce unrelated features.
- Do not remove existing functionality.
- Do not overwrite user data.
- Do not perform destructive operations without approval.
- Do not activate paid services without approval.
- Do not commit credentials.
- Maintain Git version control.
- Maintain project documentation.
- Maintain recoverable checkpoints.
- Never fabricate test results.
- Explain technical decisions.
- Ask only questions that materially affect implementation.

## 29. TESTING

Before completing each implementation phase:

- Run ESLint.
- Run TypeScript checks.
- Run relevant unit tests.
- Run relevant integration tests.
- Run production build.
- Verify responsive layouts.
- Review accessibility.
- Review security.
- Update documentation.

Use Playwright for relevant end-to-end workflows.

Clearly report tests that could not be executed.

## 30. APPROVAL PROTOCOL

The functional specification is approved.

Automatic folder creation, project documentation and environment assessment are authorized.

Application implementation is not yet authorized.

Before implementing Phase 01:

- Inspect the environment.
- Create the project directory and documentation.
- Create AGENTS.md.
- Validate the architecture.
- Identify dependencies.
- Identify risks and blockers.
- Present the detailed Phase 01 execution plan.
- Request my approval.

After each implementation phase:

- Report implemented functionality.
- List created and modified files.
- Report actual test results.
- Explain known issues.
- Provide local testing instructions.
- Update PROJECT_STATUS.md.
- Propose the next phase.
- Stop and wait for approval.

Do not automatically proceed to the next implementation phase.

## 31. START NOW

Begin with automatic project preparation.

Create the project folder and required documentation yourself if the environment permits.

Do not require me to manually create folders, AGENTS.md or configuration files.

Do not write application implementation code yet.

Present the project preparation results and detailed Phase 01 plan in Romanian.

If a permission, credential or external account is genuinely required, explain exactly what action I must perform.

I approve all. Begin the app developement. I want then to be able to modify it here. Update it on github in this repository: https://github.com/andreimihai-designam/MyCar

END OF MASTER PROMPT