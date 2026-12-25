# Development roadmap

These are proposed priorities based on the [reviewed issues](PROGRESS.md). They carry no release dates. Use [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) to check existing contracts before implementation. Record completed work and verification in [PROGRESS.md](PROGRESS.md), then remove or revise the corresponding item here.

## P0 — Protect admin actions and stored data

| Work | Done when |
| --- | --- |
| Prevent stale admin actions | Changing year or clearing a subject immediately resets the selection and resource list. Slow responses cannot restore old rows. A two-year regression check confirms that actions only affect the current selection. |
| Enforce admin access consistently | The server rejects incomplete authentication configuration at startup without exposing it. All writes require a valid admin role. Missing, invalid, expired and unauthorized sessions are covered by checks. Logout clears sensitive form state and expired sessions return to login. |
| Validate resource writes | Create and update share an explicit field list and validation rules. Both reject invalid IDs, nonexistent subjects, unsupported URL schemes and invalid units or types. Check that older records without a unit still render. |
| Make failure responses predictable | Handle rejected database operations and malformed input consistently. Return JSON errors with appropriate status codes, including 404 for missing write targets. The client handles non-JSON failures and exposes failed admin actions. |

## P1 — Complete existing workflows and make them testable

| Work | Done when |
| --- | --- |
| Establish repeatable checks | Add automated coverage for P0 cases, catalog filtering, slug lookup and resource grouping. Run the client build and checks in CI using isolated data. Document a fresh setup that works without the missing template. |
| Finish resource editing | After update validation is in place, connect the PUT endpoint through `client/src/api.js` and `Admin.jsx`. Verify save, cancel, error recovery and refreshed student views without creating a duplicate. |
| Improve student search and navigation | Distinguish loading, no matches, missing subjects and request failures. Keep the latest search result when responses arrive out of order. Give each skill card a working destination or remove its inactive action. Add an unknown-route view with a way home. |
| Resolve remaining placeholder links | Give the Support Us footer link and the generic GitHub link real destinations or hide them. Verify both from home and nested pages. |
| Check accessibility and mobile use | Use one main landmark, labeled controls and keyboard-operable category tabs with associated panels. Check focus, the PYQ table and document cards on narrow screens. |

## P2 — Improve catalog quality and maintainability

- **Clarify resource metadata.** Unassigned/all-unit notes and books (`unit: null`) and legacy single-unit title fallbacks are now supported; decide whether to store PYQ paper year and exam type explicitly and test both old and new data.
- **Make catalog changes safer.** Preview added, renamed and retired slugs before seeding. Demonstrate that a rename preserves resource associations and that rerunning the seed creates no duplicate subjects.
- **Consolidate static content.** Remove unused skill data and imports, reconcile shared skill descriptions, and review overlapping CSS rules. Check the GATE text and source link together when changing the exam year.
- **Verify external resources.** Check representative Drive, PDF and ordinary links, including files that refuse embedding. Keep an accessible way to open each original link and avoid promising a download the site cannot control.
