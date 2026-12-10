Search is on a self-managed index now: articles, products and docs are migrated (3 of 5 content types). Courses and newsletters are not.

Staging measured at 180 ms median over 200 queries. Production is not measured.

The nightly re-index job is written and tested locally, but not scheduled — scheduled jobs stay off until you approve.

Blocked on courses: they use a different schema, which needs your call.

Decision: index lesson text for courses, or titles only. Titles only ships this week; lesson text adds about two days.

Risks: the old hosted index keeps running and costing until courses and newsletters move, and no rollback has been tested.