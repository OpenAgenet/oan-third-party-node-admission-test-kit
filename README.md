# OAN Third-party Node Admission Test Kit

In addition to the existing Registrar and Discovery checks, the kit includes a black-box VC Issuer conformance evaluator. It verifies the dedicated role, governance-bound `authorizedCredentialTypes`, HTTPS status endpoint, subject and endpoint binding, operation isolation, offline admission behavior, and the independent validity of historical credentials. Its `verifiedEvidence` fields must come from the trusted VP, credential, grant, status, and governance verifiers in the test harness; values reported by the node under test are not acceptable evidence. Fixed positive and negative inputs are published under `fixtures/v1-alpha/vc-issuer/`.

Run `npm run test:step4:local` from an OAN sibling-repository workspace to execute the deterministic Rust, TypeScript, Runtime, Gateway, Sidecar, Root, Registrar, Discovery, Trust Indexer, end-to-end demo, and third-party admission gates. Live PostgreSQL multi-replica, capacity, rolling-upgrade, and production canary gates remain environment-owned and are not represented as local successes.

Gateway and Sidecar lab cases that require the separate `oan-agent-integration-lab` fixture repository remain part of the environment integration gate; the local gate runs their self-contained library, boundary, outbound-presentation, and IPC tests explicitly.

This repository provides the V1-alpha evaluation package for the OpenAgenet (OAN)
third-party Registrar and Discovery node admission test kit. OpenAgenet (OAN)
is an open infrastructure project for the Internet of Agents (IoA), and this
package checks whether admission-test rules for multi-node Registrar and
Discovery participation can be executed reproducibly.

The current evaluation target is the test kit itself. An independent testing
service can run the package without deploying OAN nodes, connecting to a
blockchain, receiving private keys, or accessing production services. The
package uses fixed offline fixtures, deterministic expected outputs, and
binary PASS/FAIL requirement checks.

Passing this package does not authorize any third-party node. It only shows
that the test kit can execute the required technical rules, recognize positive
and negative fixtures, redact sensitive evidence, and produce reproducible JSON
and Markdown reports.

Package name: `@openagenet/oan-third-party-node-admission-test-kit`.

## What This Package Contains

- TypeScript CLI and reusable library source code under `src/`.
- Fixed V1-alpha fixtures under `fixtures/v1-alpha/`.
- One Vitest file for each of the 49 requirement checks under
  `tests/requirements/`.
- Unit and fixture tests under `tests/`.
- Evaluation scripts under `scripts/`.
- Authorized-domain taxonomy data under `data/`.
- Package guide in `EVALUATION_PACKAGE.md`.
- Build and runtime metadata in `package.json`, `package-lock.json`, and
  `tsconfig.json`.

Generated `dist/` and `reports/` directories are runtime artifacts. They are
not required as source inputs for evaluation.

## Evaluation Scope

V1-alpha focuses on an offline, fixed-fixture evaluation of the test kit. It
covers:

- configuration loading and endpoint resolution;
- Registrar and Discovery profile checks;
- node identity consistency checks;
- authorized-domain syntax, canonicalization, cardinality, and coverage rules;
- Registrar resource registration package checks;
- DID document, resource metadata, credential, and package binding checks;
- Discovery query validation and visibility checks;
- lifecycle-state checks;
- public-format crypto samples;
- fixed governance authorization snapshots;
- `did:oan` DID document and resource-package consistency;
- governance-aware admission constraints for Registrar and Discovery profiles;
- provenance and no-secret fixture metadata;
- report redaction, repeatability, and report structure checks;
- 49 requirement checks, each with an explicit PASS/FAIL result.

The package intentionally does not perform live node admission, live governance
queries, production blockchain access, or official authorization review.

## Runtime Requirements

- Node.js 20 or newer.
- npm.
- No OAN node runtime.
- No private keys.
- No network access for fixed fixture evaluation.

## Quick Start

Run from the repository root:

```bash
npm install
npm run evaluation:check
```

`npm run evaluation:check` runs the full local evaluation flow. The terminal
output is divided into preparation steps, the 49 formal requirement checks,
evidence preparation, and post-checks:

```bash
npm test
npm run test:fixtures
npm run test:requirements
npm run fixture:evaluate
npm run evaluation:repeat
npm run requirements:check
npm run build
```

The package passes the V1-alpha fixed-fixture evaluation when all commands exit
with code `0`.

To run one formal requirement check, pass either the full self-describing ID or
its unique short prefix:

```bash
npm run evaluation:check -- REQ-2.2.2-04-非规范域拒绝
npm run evaluation:check -- REQ-2.2.2-04
```

Single-check mode runs only the matching Vitest file under
`tests/requirements/` and then generates a one-item PASS/FAIL requirement
report. The report still uses the canonical full requirement ID.

## Main Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Runs core unit tests for configuration, authorized domains, report generation, and redaction. |
| `npm run test:fixtures` | Validates the fixed fixture package and expected outputs. |
| `npm run test:requirements` | Runs the 49 requirement-check Vitest files. |
| `npm run fixture:evaluate` | Executes the closed-loop fixture evaluation and writes JSON/Markdown reports. |
| `npm run evaluation:repeat` | Re-runs fixture evaluation to verify deterministic output. |
| `npm run requirements:check` | Generates the requirement-check report. |
| `npm run build` | Compiles the TypeScript package. |
| `npm run evaluation:check` | Runs the complete staged evaluation sequence. |
| `npm run evaluation:check -- <REQ-ID>` | Runs one selected formal requirement check. |

The `npm test` and `npm run test:fixtures` commands are preparation checks for
the test kit and fixed fixtures. The `npm run fixture:evaluate` command prepares
fixture evidence for the requirement report. The `npm run evaluation:repeat`
and `npm run build` commands are post-checks. They are not counted as the formal
49 requirement checks. The formal requirement checks are represented by
`npm run test:requirements` and summarized by `npm run requirements:check`.

## Generated Reports

The evaluation commands write reports under `reports/`:

```text
reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.json
reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.md
reports/fixtures-v1-alpha/repeatability/repeatability-report.json
reports/fixtures-v1-alpha/requirements/requirement-checks.json
reports/fixtures-v1-alpha/requirements/requirement-checks.md
```

Single-check mode writes a separate one-item report, for example:

```text
reports/fixtures-v1-alpha/requirements/requirement-check-2.2.2-4.json
reports/fixtures-v1-alpha/requirements/requirement-check-2.2.2-4.md
```

The `reports/` directory is generated locally and is not committed.

Every executed case has a binary result:

- `passed: true` with `verdict: "PASS"`;
- `passed: false` with `verdict: "FAIL"`.

Negative fixtures pass only when the kit detects the expected invalid condition
and records the expected reason code. Ambiguous verdicts such as `warning`,
`skip`, or `manualReview` are not valid substitutes for PASS/FAIL.

## Fixed Fixtures

The fixed package lives under `fixtures/v1-alpha/`.

Important files and directories:

| Path | Purpose |
| --- | --- |
| `manifest.json` | Authoritative list of fixture cases, inputs, expected outputs, and evaluators. |
| `case-matrix.md` | Human-readable fixture case matrix. |
| `requirements-traceability-matrix.md` | Mapping between requirement checks and supporting fixtures. |
| `configs/` | Reference Registrar and Discovery local profiles. |
| `resources/` | Resource registration input and expected validation scenarios. |
| `discovery/` | Discovery query and visibility scenarios. |
| `domains/` | Authorized-domain coverage and canonicalization scenarios. |
| `crypto/` | Public Ed25519-format samples with payload, public key, signature, and expected result only. |
| `governance/` | Fixed authorization-state snapshots for offline checks. |
| `provenance/` | Fixture source, generation, redaction, and no-secret metadata. |
| `expected/` | Expected output for each fixture case. |

The fixture package is deterministic. It is designed so an evaluator can rerun
the same commands and compare the same PASS/FAIL outcomes without contacting an
OAN network.

## Authorized Domains

The package bundles `data/authorized_domain_taxonomy.v1.json` so that
authorized-domain checks can run offline.

Implemented V1-alpha rules include:

- `["*"]` means all authorized domains and must be used alone.
- `[]` represents no authorization and cannot cover any requested domain.
- A parent domain covers its child domains.
- A child domain does not cover its parent or siblings.
- Concrete domain lists accept at most 116 entries.
- Unknown, duplicate, uppercase, whitespace-padded, or wildcard-mixed values
  are rejected.

## Optional CLI Self-check

The package also includes a local `self-check` CLI profile for simple node
profile validation:

```bash
npm run self-check -- --config examples/self-check-registrar.json --out reports/self-check-registrar
```

After building, the compiled CLI can be run as:

```bash
node dist/cli/index.js self-check --config examples/self-check-discovery.json --out reports/self-check-discovery
```

Network checks are disabled by default. Set `execution.allowNetwork` to `true`
only when the target endpoint is intended to be contacted.

## Conclusion Boundary

This package can support an independent conclusion that the test kit passes or
fails the fixed V1-alpha technical evaluation.

It must not be interpreted as:

- an authorization of any third-party Registrar or Discovery node;
- an official OAN admission decision;
- proof that a live node has passed production admission;
- proof that a live blockchain, Root node, Registrar node, Discovery node, or
  Trust Indexer was evaluated.

Live third-party node admission is a separate process and may require an OAN
test environment, Root authorization state, node endpoints, operational review,
and governance records.

## License

This project is licensed under the GNU Affero General Public License v3.0.

AGPL-3.0 is intentionally used because this test kit may be offered as a network
service by operators or testing providers. If someone modifies and provides this
software over a network, AGPL-3.0 requires them to make the corresponding source
code available under the same license terms.
