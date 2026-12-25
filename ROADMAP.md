# Development roadmap

These are proposed priorities based on the [reviewed issues](PROGRESS.md). They carry no release dates. Use [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) to check existing contracts before implementation. Record completed work and verification in [PROGRESS.md](PROGRESS.md), then remove or revise the corresponding item here.

## P0 — Protect admin actions and stored data

| Work | Done when |
| --- | --- |
| Verify production deployment | Confirm the exact client origin, production credentials and trusted proxy configuration. Check login throttling through the host and use a shared counter store before scaling to multiple processes. |
| Verify persistence | Exercise authorized writes on a disposable MongoDB database, including concurrent edits, legacy unit handling and database failures. Review legacy links omitted by URL validation. |

## P1 — Complete existing workflows and make them testable

| Work | Done when |
| --- | --- |
| Establish repeatable checks | Extend server security tests with automated browser coverage for admin year changes, catalog filtering, slug lookup and resource grouping. Run the client build and checks in CI using isolated data. Verify the README setup on a fresh checkout. |
| Finish resource editing | Connect the PUT endpoint through `client/src/api.js` and `Admin.jsx`. Verify save, cancel, error recovery and refreshed student views without creating a duplicate. |
| Improve student search and navigation | Distinguish loading, no matches, missing subjects and request failures. Keep the latest search result when responses arrive out of order. Verify skill cards resolve to the correct detail pages. Add an unknown-route view with a way home. |
| Resolve remaining placeholder links | Give the Support Us footer link and the generic GitHub link real destinations or hide them. Verify both from home and nested pages. |
| Check accessibility and mobile use | Use one main landmark, labeled controls and keyboard-operable category tabs with associated panels. Check focus, the PYQ table and document cards on narrow screens. |

## P2 — Improve catalog quality and maintainability

- **Clarify resource metadata.** Unassigned/all-unit notes and books (`unit: null`) and legacy single-unit title fallbacks are now supported; decide whether to store PYQ paper year and exam type explicitly and test both old and new data.
- **Make catalog changes safer.** Preview added, renamed and retired slugs before seeding. Demonstrate that a rename preserves resource associations and that rerunning the seed creates no duplicate subjects.
- **Consolidate static content.** Remove unused skill data and imports, reconcile shared skill descriptions, and review overlapping CSS rules. Check the GATE text and source link together when changing the exam year.
- **Verify external resources.** Check representative Drive, PDF and ordinary links, including files that refuse embedding. Keep an accessible way to open each original link and avoid promising a download the site cannot control.
