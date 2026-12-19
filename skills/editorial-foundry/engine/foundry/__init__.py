"""Starlight Editorial Foundry engine.

Deterministic rendering for the publication.v1 spec. No model calls happen here:
text, numbers, charts and layout come from the spec, and every output carries a
receipt of what was built from what.
"""

__version__ = "0.1.0"
SPEC_SCHEMA = "starlight.publication.v1"
