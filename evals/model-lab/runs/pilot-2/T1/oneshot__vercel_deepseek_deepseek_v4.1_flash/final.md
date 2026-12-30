Search now runs on a self-managed index, not the hosted one: 3 of 5 content types moved (articles, products, docs), courses and newsletters did not.

Staging median was 180 ms across 200 queries; production has not been measured.

The nightly re-index job is written and tested locally but not scheduled.

Two things are blocked. The schedule needs your approval. Courses use a different schema and need a call: index lesson text, or titles only.

Your decision: titles only ships this week; lesson text adds about two days.

Two open risks: the old hosted index keeps costing money until courses and newsletters move, and there is no tested rollback for the new index.