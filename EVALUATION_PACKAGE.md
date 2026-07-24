# Independent Evaluation Package Guide

This repository is designed to be handed to an independent testing service as a
closed-loop V1-alpha evaluation package.

The evaluation target is the test kit itself. The evaluator does not need to
deploy OAN nodes, connect to a blockchain, receive private keys, or access any
production service.

## Package Contents

The package contains:

- TypeScript CLI and library source code under `src/`.
- Unit tests under `tests/`.
- One requirement-check test file per indicator under `tests/requirements/`.
- Fixed offline fixtures under `fixtures/v1-alpha/`.
- A fixture manifest at `fixtures/v1-alpha/manifest.json`.
- A case matrix at `fixtures/v1-alpha/case-matrix.md`.
- Fixture expansion planning lives in the OAN design documentation repository and is not part of the executable delivery boundary.
- Derived public-only crypto samples under `fixtures/v1-alpha/crypto/`.
- Fixed governance snapshots under `fixtures/v1-alpha/governance/`.
- Provenance records under `fixtures/v1-alpha/provenance/`.
- Positive and negative Registrar resource fixtures.
- Positive and negative Discovery query fixtures.
- Sensitive evidence fixtures for report redaction checks.
- A closed-loop evaluation script at `scripts/run-fixture-evaluation.ts`.
- A repeatability script at `scripts/run-repeat-evaluation.ts`.
- A requirement-check script at `scripts/run-requirement-checks.ts`.
- Build metadata in `package.json`, `package-lock.json`, and `tsconfig.json`.

The source package is authoritative. Generated `dist/` and `reports/`
directories are runtime artifacts and are not required as evaluation inputs.
The fixture expansion plan is maintained in `oan-design-docs/oan-onboard-tests` and does not extend the executable manifest contract by itself.

## Required Runtime

- Node.js 20 or newer.
- npm.
- No OAN node runtime.
- No network access is required for fixed fixture evaluation.

## Evaluation Commands

Run the following commands from the repository root:

```bash
npm install
npm run evaluation:check
```

The combined check runs the following sequence: preparation checks, the 49
formal requirement checks, evidence preparation, and post-checks. Preparation,
evidence preparation, and post-check steps are not counted as the formal 49
requirement checks:

```bash
npm test
npm run test:fixtures
npm run test:requirements
npm run fixture:evaluate
npm run evaluation:repeat
npm run requirements:check
npm run build
```

The evaluator may also run one selected formal requirement check by passing the
full self-describing requirement ID or its unique short prefix:

```bash
npm run evaluation:check -- REQ-2.2.2-04-非规范域拒绝
npm run evaluation:check -- REQ-2.2.2-04
```

Single-check mode runs only the matching Vitest file under
`tests/requirements/` and generates a one-item PASS/FAIL requirement report.
The selected report uses the canonical full requirement ID even when the short
prefix is provided.

The fixed fixture evaluation writes:

```text
reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.json
reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.md
reports/fixtures-v1-alpha/repeatability/repeatability-report.json
reports/fixtures-v1-alpha/requirements/requirement-checks.json
reports/fixtures-v1-alpha/requirements/requirement-checks.md
```

Single-check mode writes a separate one-item report under the same requirements
report directory, for example:

```text
reports/fixtures-v1-alpha/requirements/requirement-check-2.2.2-4.json
reports/fixtures-v1-alpha/requirements/requirement-check-2.2.2-4.md
```

Derived public fixtures can be regenerated locally with:

```bash
npm run fixture:generate-derived
```

The generator reads local secret material only when the optional environment
variable `OAN_FIXTURE_SECRET_FILE` is set. It writes public outputs only and
rejects any generated file that still contains secret-bearing text.

The `reports/` directory contains generated artifacts and is intentionally not
committed.

## Pass Criteria

The V1-alpha package passes the independent fixed-fixture evaluation when:

- `npm test` exits with code `0`.
- `npm run test:fixtures` exits with code `0`.
- `npm run test:requirements` exits with code `0`.
- `npm run fixture:evaluate` exits with code `0`.
- `npm run evaluation:repeat` exits with code `0`.
- `npm run requirements:check` exits with code `0`.
- `npm run build` exits with code `0`.
- `npm run evaluation:check` exits with code `0`.
- The generated JSON report has `summary.outcome` equal to `pass`.
- Every result item has `passed: true` and `verdict: "PASS"`.
- The generated requirement-check report has `summary.outcome` equal to `pass`
  and exactly `49` binary PASS/FAIL checks.
- Preparation, evidence-preparation, repeatability, and build-validation
  commands may print their own test counts. Those counts are internal
  consistency checks and are not the number of formal requirement checks.
- The `tests/requirements/` directory contains exactly one Vitest file for each
  requirement check. File names start with the indicator section and in-table
  order, for example `2.2.3-1-credential-sample-validation.test.ts`.
- Negative fixtures are reported as PASS only because the expected invalid
  condition was detected with the expected reason code.
- The repeatability report has `outcome` equal to `pass` and `driftCount` equal
  to `0`.

No case may use an ambiguous verdict such as `warning`, `skip`, or
`manualReview`.

## Report Evidence

The JSON and Markdown reports include:

- kit version, protocol version, resource namespace, and runtime environment;
- config hash, fixture package hash, taxonomy snapshot hash, and report hash;
- pass/fail totals and mandatory-level totals;
- per-case ID, title, verdict, `passed` boolean, duration, expected outcome,
  actual outcome, expected reason code, actual reason code, and fixture paths;
- a scope boundary statement and independence statement.

The fixed package does not require network access. If a report or log contains
private keys, tokens, cookies, API keys, database URLs, or local filesystem
paths, that is a package defect and should be reported as a failed evaluation
finding.

The `crypto/` directory contains real-format Ed25519 samples, but only with
public keys, signatures, payloads, expected results, and provenance metadata.
No private keys are committed.

## Fixture Package Hash

The generated report includes:

- `fixtures.packageId`
- `fixtures.version`
- `fixtures.packageHash`
- `fixtures.taxonomySnapshotHash`

These fields allow the evaluator to confirm that the manifest, fixture inputs,
expected outputs, and authorized-domain taxonomy were evaluated as a stable
package.

## Scope Boundary

This package does not certify any third-party Registrar or Discovery node. It
only shows that the admission test kit can execute deterministic rules,
recognize positive and negative fixtures, redact sensitive evidence, and produce
binary JSON/Markdown reports.

Live node admission remains a separate process. A future live-node evaluation
may require an OAN test environment, Root authorization state, node endpoints,
governance records, and operational review.
