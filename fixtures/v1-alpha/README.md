# V1-alpha Fixed Fixtures

This directory contains fixed inputs and expected outputs for independent
evaluation of the OAN third-party node admission test kit.

The fixtures are intentionally offline and deterministic. They are used to
verify that the test kit can:

- load stable Registrar and Discovery node profiles;
- execute the local self-check case set;
- produce explicit per-case `PASS` or `FAIL` verdicts;
- generate repeatable summary fields and case identifiers;
- keep mock responses and sample inputs separate from implementation code.

The fixed samples align with the current OAN implementation in offline form:
`did:oan` identifiers use four-character semantic codes, resource DID documents
carry DID Core verification fields and `oanMetadata`, Discovery queries use the
protocol `query` and `limit` fields, and resource visibility is checked against
resource type, protocol bindings, capability tags, lifecycle state, and
authorized-domain coverage. Capability-tag matching follows the current OAN
keyword Discovery behavior: a resource can match when any requested tag is
present in the resource metadata. Query-level `authorizedDomains` fixtures are
admission-test inputs for exercising authorized-domain enforcement, while
Discovery visibility itself is bounded by the Discovery node grant and each
resource package's `authorizedDomains`.

The package now also includes derived public-only samples:

- `crypto/` stores real-format Ed25519 samples with payload, public key,
  signature, and expected result only.
- `governance/` stores fixed chain-authorization snapshots for offline
  authorization-state checks.
- `provenance/` records the source, generation time, source commit, redaction
  policy, and the fact that no secret material was committed. The provenance
  record itself is part of the executable package and is checked by the
  manifest.

The resource fixtures under `resources/` continue to hold registration
submission inputs and outputs. Those resource proof values remain deterministic
fixture values for binding and shape checks. The offline package validates
binding, presence, shape, reporting behavior, and public verification samples;
it does not claim to perform live governance queries or production node
admission.

## Directory Layout

```text
fixtures/v1-alpha/
  manifest.json
  case-matrix.md
  configs/
    reference-registrar.local.json
    reference-discovery.local.json
  resources/
    registrar-resource.valid.json
    registrar-resource.domain-out-of-scope.json
    registrar-resource.did-mismatch.json
  crypto/
    resource-registration-signature.valid.json
    resource-registration-signature.invalid-tampered-payload.json
  governance/
    registrar-authorization.active.snapshot.json
    discovery-authorization.revoked.snapshot.json
  provenance/
    derived-fixture-source.json
  discovery/
    discovery-query.visibility.json
    discovery-query.domain-out-of-scope.json
  security/
    sensitive-evidence.json
  expected/
    *.expected.json
  mock-responses/
    health.ok.json
  expected-reports/
    reference-registrar-summary.json
    reference-discovery-summary.json
```

## How To Run

```bash
npm test
npm run test:fixtures
npm run fixture:evaluate
```

`npm run test:fixtures` checks the fixed expectations directly. `npm run
fixture:evaluate` writes a closed-loop evaluation report under
`reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/`.
The generated reports are runtime artifacts and are not committed.

Negative fixtures are successful evaluation cases when the kit detects the
expected invalid condition and records the expected reason code. For example, a
resource outside the Registrar grant is expected to be invalid, so the case
passes only when the evaluator returns `DOMAIN_OUT_OF_SCOPE`.

Each manifest case references one input fixture and one expected-output fixture.
The package self-check fails if an expected-output file is missing or if its
declared outcome disagrees with the manifest.

Fixture expansion planning is maintained in the OAN design documentation
repository and is not part of the executable manifest contract unless its
proposed fixtures are later added to `manifest.json`.
