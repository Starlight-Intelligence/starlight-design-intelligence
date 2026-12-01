job: Prove the factory gate separates a compliant surface from three named defects
audience: the person reviewing this pipeline
surface: landing-page
brand: starlight
referenceBar: Linear > restraint under density
constraints: self-contained HTML | no remote assets | one h1
acceptance: one variant passes the gate | two variants fail on named blocking checks

These variants are gate fixtures. They exist to test the audit, not to be
design proposals and not to be shipped. Variant A is deliberately compliant so
the gate can be shown passing. B and C each carry a small number of named
defects so the gate can be shown failing for the right reason.
