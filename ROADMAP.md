# Development roadmap

These are proposed priorities based on the [reviewed issues](PROGRESS.md). They carry no release dates. Use [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) to check existing contracts before implementation. Record completed work and verification in [PROGRESS.md](PROGRESS.md), then remove or revise the corresponding item here.

## P0 — Protect admin actions and stored data

| Work | Done when |
| --- | --- |
| Verify production deployment | Test the [Blueprint](render.yaml) in staging. Confirm both HTTPS origins, database access and trusted proxy configuration. Check login and form throttling through the host and use a shared counter store before scaling to multiple processes. |
| Review production data | Review legacy links omitted by URL validation, verify backups and decide how long to keep support submissions and how to remove them. |

## P1 — Complete existing workflows and make them testable

| Work | Done when |
| --- | --- |
| Verify hosted checks | Confirm the first [CI run](.github/workflows/checks.yml) installs both packages and completes the API, database, browser and build checks on a hosted runner. |
| Improve student search and navigation | Distinguish loading, no matches, missing subjects and request failures. Keep the latest search result when responses arrive out of order. Verify skill cards resolve to the correct detail pages. Add an unknown-route view with a way home. |
| Resolve remaining placeholder links | Give the Support Us footer link and the generic GitHub link real destinations or hide them. Verify both from home and nested pages. |
| Check accessibility and mobile use | Use one main landmark, labeled controls and keyboard-operable category tabs with associated panels. Check focus, the PYQ table and document cards on narrow screens. |

## P2 — Improve catalog quality and maintainability

- **Clarify resource metadata.** Unassigned/all-unit notes and books (`unit: null`) and legacy single-unit title fallbacks are now supported; decide whether to store PYQ paper year and exam type explicitly and test both old and new data.
- **Make catalog changes safer.** Preview added, renamed and retired slugs before seeding. Demonstrate that a rename preserves resource associations.
- **Consolidate static content.** Remove unused skill data and imports, reconcile shared skill descriptions, and review overlapping CSS rules. Check the GATE text and source link together when changing the exam year.
- **Verify external resources.** Check representative Drive, PDF and ordinary links, including files that refuse embedding. Keep an accessible way to open each original link and avoid promising a download the site cannot control.
