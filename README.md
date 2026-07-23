# OAN Third-party Node Admission Test Kit

This repository hosts the TypeScript-first admission test kit for third-party
OAN Registrar and Discovery nodes.

The kit is intended to provide a repeatable, evidence-producing technical test
workflow for node operators, OAN official operators, and independent testing
services. It does not grant OAN authorization by itself. Official node admission
still depends on OAN governance, Root authorization state, Root bulletin output,
and the operational review process.

## Purpose

OAN supports third-party infrastructure nodes that participate in trusted
resource registration, Root-mediated distribution, and Discovery indexing. Before
a third-party Registrar or Discovery node can be recognized by the official OAN
network, it should be checked against the same technical rules used for official
reference nodes.

V1-alpha currently provides a portable CLI and reusable library foundation for:

- JSON profile loading and schema validation.
- Endpoint resolution from `baseUrl` or explicit node endpoints.
- Bundled authorized-domain taxonomy loading.
- `authorizedDomains` syntax, canonical value, cardinality, and coverage checks.
- Safe local `self-check` cases for Registrar and Discovery node profiles.
- Optional health endpoint smoke check when network checks are explicitly enabled.
- JSON and Markdown report generation.
- Evidence redaction helpers for future formal test evidence.

The full test kit is planned to cover:

- Registrar public API conformance.
- Discovery public API conformance.
- DID document and resource metadata validation.
- `authorizedDomains` syntax, canonical value, cardinality, and enforcement
  checks.
- Root, CDN, bulletin, and Trust Indexer consistency checks.
- Root-authorized summary notification and Discovery synchronization behavior.
- Active, suspended, and revoked lifecycle-state checks.
- Security, redaction, audit, and report evidence checks.
- Official reference baseline generation and comparison.

## Profiles

The CLI exposes three visible profiles. In V1-alpha, only `self-check` executes
real cases. `reference` and `formal` are intentionally reserved for the next
implementation stage after the official Root, bulletin, Trust Indexer, and
formal evidence interfaces are locked.

| Profile | Audience | Purpose |
| --- | --- | --- |
| `self-check` | Third-party node operators | Run safe local checks before applying for formal admission. |
| `reference` | OAN official operators | Run the same mandatory cases against official reference Registrar and Discovery nodes. |
| `formal` | OAN official operators or authorized testing services | Produce full evidence for official admission review. |

## Install

```bash
npm install
npm run build
npm test
```

## CLI Usage

```bash
npm run self-check -- --config examples/self-check-registrar.json --out reports/self-check-registrar
```

After `npm run build`, the compiled CLI is available at:

```bash
node dist/cli/index.js self-check --config examples/self-check-discovery.json --out reports/self-check-discovery
```

The command writes:

- `report.json`
- `report.md`

Every executed case has an explicit binary outcome in the JSON report:
`passed: true` with `verdict: "PASS"`, or `passed: false` with
`verdict: "FAIL"`. Non-blocking warnings may be recorded as diagnostics, but
they do not replace the case verdict. Missing configuration, fixtures, or
preconditions are reported as failed cases with reason evidence rather than as
skipped cases.

`reference` and `formal` currently exit with code `2` and a clear V1-alpha
message.

## Technology Direction

The test kit is implemented primarily in TypeScript:

- Node.js runtime.
- TypeScript CLI plus reusable library modules.
- JSON configuration and JSON/Markdown reports.
- Cross-platform execution on Windows and Linux.
- Portable test logic, with no PowerShell-only core workflow.

Implemented V1-alpha areas:

- profile loading and endpoint resolution;
- case registry and execution engine;
- HTTP client with request/response evidence capture;
- authorization-domain validators;
- positive and negative self-check fixtures;
- JSON and Markdown report generation.

Future implementation areas:

- DID document and VC validation against the current OAN protocol packages;
- Registrar and Discovery API conformance suites;
- Root bulletin and Trust Indexer consistency checks;
- lifecycle-state checks for active, suspended, and revoked nodes;
- baseline comparison for official reference nodes;
- third-party formal admission evidence packaging.

## Configuration Example

```json
{
  "profile": "self-check",
  "node": {
    "id": "example-registrar",
    "role": "registrar",
    "baseUrl": "https://registrar.example.org",
    "expectedAuthorizedDomains": ["*"]
  },
  "execution": {
    "allowNetwork": false,
    "timeoutMs": 10000
  }
}
```

`baseUrl` is expanded to default endpoint paths such as `/health`. Explicit
`node.endpoints.health`, `node.endpoints.registrar`, or
`node.endpoints.discovery` values override the defaults.

Network checks are disabled by default. Set `execution.allowNetwork` to `true`
only when the target endpoint is intended to be contacted.

## Authorized Domains

The V1-alpha package bundles `data/authorized_domain_taxonomy.v1.json` so the
test kit can run independently. The current taxonomy contains 24 parent domains
and 140 child domains, for 164 valid domain identifiers in total. It also keeps
the snapshot hash used by OAN design material.

Validation rules implemented in V1-alpha:

- `["*"]` means all authorized domains and must be used alone.
- `[]` can represent no node authorization in a profile, but it is invalid for
  an active resource-domain assertion.
- A parent domain covers its child domains.
- A child domain does not cover its parent or siblings.
- Concrete domain lists accept at most 116 entries.
- Unknown, duplicate, uppercase, or whitespace-padded values are rejected.

## Trust Boundary

Passing this test kit is technical evidence, not an authorization act.

`baseUrl` is a routing convenience for users and test profiles. It is not a
trust source. OAN trust should still be derived from DID documents, Root
authorization, governance state, Root bulletin output, and Trust Indexer state.

## Related Design Material

The detailed design is maintained in the OAN design documentation repository:

- `oan-design-docs/oan-onboard-tests/tests-kit/third-party-registrar-discovery-node-admission-test-kit-design.md`
- `oan-design-docs/oan-onboard-tests/OAN第三方注册发现节点接入测试套件-第三方测试服务要求_V1.0.md`

## License

This project is licensed under the GNU Affero General Public License v3.0.

AGPL-3.0 is intentionally used because this test kit may be offered as a network
service by operators or testing providers. If someone modifies and provides this
software over a network, AGPL-3.0 requires them to make the corresponding source
code available under the same license terms.

In short: forks and modifications are allowed by open-source rules, but hidden
closed-source modified network services are not compatible with this license.
