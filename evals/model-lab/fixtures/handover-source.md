# Handover: site search migration

Date: 2026-12-04. Owner: Claude. Branch: agent/claude/search-migration.

## Changed
- Moved site search from the old hosted index to a self-managed index. 3 of 5 content types are migrated: articles, products, docs. Courses and newsletters are not.
- Query latency measured on the staging index at a median of 180 ms over 200 queries. Production has not been measured.
- Added a nightly re-index job. It is written and tested locally, and it is not scheduled.

## Blocked
- Scheduling the nightly job needs Frank's approval, because scheduled jobs stay off until approved.
- Courses use a different schema. Mapping it needs a decision on whether lesson text is indexed or only titles.

## Decision needed
Frank: index lesson text for courses, or titles only. Titles only ships this week; lesson text adds about two days.

## Risks
- The old hosted index stays on until courses and newsletters move. Its cost continues.
- No rollback tested for the new index.
