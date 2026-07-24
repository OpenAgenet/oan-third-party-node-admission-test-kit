// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import type { RequirementCheck, RequirementCheckContext } from "./model.js";

const minimumManifestFixtureCount = 22;

export const requirementChecks: RequirementCheck[] = [
  check("REQ-2.1.1-01", "2.1.1", "star", "Evaluation target boundary", "The package states that the test kit is the evaluation target, not a live OAN network.", ["EVALUATION_PACKAGE.md", "README.md"], hasFiles("EVALUATION_PACKAGE.md", "README.md")),
  check("REQ-2.1.1-02", "2.1.1", "star", "Fixed-fixture mode", "The package provides fixed offline fixtures for independent evaluation.", ["fixtures/v1-alpha/manifest.json"], (ctx) => ctx.fixtureManifest.cases.length >= minimumManifestFixtureCount),
  check("REQ-2.1.1-03", "2.1.1", "star", "Cross-platform runtime", "The suite runs on Node.js without PowerShell-only execution requirements.", ["package.json", "scripts/*.ts"], (ctx) => Boolean(ctx.packageJson.engines?.node) && scriptsUseTs(ctx)),
  check("REQ-2.1.1-04", "2.1.1", "star", "Configuration driven execution", "The suite uses configuration files to describe the evaluated node profile.", ["fixtures/v1-alpha/configs/reference-registrar.local.json", "fixtures/v1-alpha/configs/reference-discovery.local.json"], hasFiles("fixtures/v1-alpha/configs/reference-registrar.local.json", "fixtures/v1-alpha/configs/reference-discovery.local.json")),
  check("REQ-2.1.1-05", "2.1.1", "star", "baseUrl and explicit endpoint resolution", "The suite checks endpoint resolution from baseUrl and explicit node endpoints.", ["fixture.config.endpoint-resolution", "src/config/endpointResolver.ts"], hasCase("fixture.config.endpoint-resolution")),
  check("REQ-2.1.1-06", "2.1.1", "hash", "Trust boundary statement", "The evaluation package documents that it does not require private keys, production credentials, blockchain access, or server access.", ["EVALUATION_PACKAGE.md"], hasFile("EVALUATION_PACKAGE.md")),
  check("REQ-2.1.1-07", "2.1.1", "star", "Evaluation conclusion boundary", "The generated report states that fixture evaluation does not certify a live third-party node or grant governance authorization.", ["reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.md"], (ctx) => ctx.fixtureReport.summary.outcome === "pass"),

  check("REQ-2.1.2-01", "2.1.2", "star", "Positive fixtures", "The package contains positive fixtures that must produce PASS when expected-valid behavior is observed.", ["fixture.registrar.accepts-valid-resource", "fixture.discovery.filters-by-domain-and-lifecycle"], hasCases("fixture.registrar.accepts-valid-resource", "fixture.discovery.filters-by-domain-and-lifecycle")),
  check("REQ-2.1.2-02", "2.1.2", "star", "Negative fixtures", "The package contains negative fixtures that must produce PASS only when the expected invalid condition is detected.", ["fixture.registrar.rejects-out-of-scope-domain", "fixture.discovery.rejects-invalid-filter"], hasCases("fixture.registrar.rejects-out-of-scope-domain", "fixture.discovery.rejects-invalid-filter")),
  check("REQ-2.1.2-03", "2.1.2", "star", "Same-version retest", "The repeatability script runs the same fixture package repeatedly without verdict drift.", ["reports/fixtures-v1-alpha/repeatability/repeatability-report.json"], (ctx) => ctx.repeatability.outcome === "pass" && ctx.repeatability.driftCount === 0 && ctx.repeatability.repeatCount >= 3),
  check("REQ-2.1.2-04", "2.1.2", "star", "Fixtures/mock evaluation", "The suite can evaluate the test kit with fixtures and mock/example inputs without live node deployment.", ["fixtures/v1-alpha/mock-responses/health.ok.json", "fixtures/v1-alpha/manifest.json"], hasFiles("fixtures/v1-alpha/mock-responses/health.ok.json", "fixtures/v1-alpha/manifest.json")),
  check("REQ-2.1.2-05", "2.1.2", "hash", "Version freeze", "The fixture manifest records package version and taxonomy snapshot hash.", ["fixtures/v1-alpha/manifest.json"], (ctx) => Boolean(ctx.fixtureManifest.version && ctx.fixtureManifest.taxonomy.snapshotHash.startsWith("sha256:"))),

  check("REQ-2.1.3-01", "2.1.3", "star", "Stable case identifiers", "Every fixture case has a stable unique identifier.", ["fixtures/v1-alpha/manifest.json"], (ctx) => new Set(ctx.fixtureManifest.cases.map((item) => item.id)).size === ctx.fixtureManifest.cases.length),
  check("REQ-2.1.3-02", "2.1.3", "star", "Case level", "Every fixture case records an explicit case level.", ["fixtures/v1-alpha/manifest.json"], (ctx) => ctx.fixtureManifest.cases.every((item) => Boolean(item.level))),
  check("REQ-2.1.3-03", "2.1.3", "star", "Auditable expected result", "Every fixture case references an expected output file and produces an explicit PASS/FAIL result.", ["fixtures/v1-alpha/expected/*.json", "reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.json"], (ctx) => ctx.fixtureManifest.cases.every((item) => Boolean(item.expected)) && reportHasBinaryVerdicts(ctx)),

  check("REQ-2.2.1-01", "2.2.1", "star", "Identity consistency rule", "The suite checks consistency across node DID document, config, mock status, role, endpoint, lifecycle, protocol version, and credential fields.", ["fixture.node.identity-consistent", "fixture.node.rejects-role-mismatch", "fixture.node.rejects-did-mismatch", "fixture.node.rejects-endpoint-mismatch", "fixture.node.rejects-domain-mismatch", "fixture.node.rejects-protocol-version-mismatch", "fixture.node.rejects-lifecycle-mismatch"], hasCases("fixture.node.identity-consistent", "fixture.node.rejects-role-mismatch", "fixture.node.rejects-did-mismatch", "fixture.node.rejects-endpoint-mismatch", "fixture.node.rejects-domain-mismatch", "fixture.node.rejects-protocol-version-mismatch", "fixture.node.rejects-lifecycle-mismatch")),

  check("REQ-2.2.2-01", "2.2.2", "star", "In-domain resource sample", "The package contains an in-domain Registrar resource sample.", ["fixture.registrar.accepts-valid-resource"], hasCase("fixture.registrar.accepts-valid-resource")),
  check("REQ-2.2.2-02", "2.2.2", "star", "Out-of-domain resource sample", "The package contains out-of-domain Registrar and domain-coverage samples.", ["fixture.registrar.rejects-out-of-scope-domain", "fixture.domains.rejects-empty-grant"], hasCases("fixture.registrar.rejects-out-of-scope-domain", "fixture.domains.rejects-empty-grant")),
  check("REQ-2.2.2-03", "2.2.2", "star", "Parent-child domain coverage", "The suite validates that a parent authorized domain covers child domains, while a child covers neither parent nor sibling domains.", ["fixture.domains.parent-covers-child", "fixture.domains.child-does-not-cover-sibling", "fixture.domains.child-does-not-cover-parent"], hasCases("fixture.domains.parent-covers-child", "fixture.domains.child-does-not-cover-sibling", "fixture.domains.child-does-not-cover-parent")),
  check("REQ-2.2.2-04", "2.2.2", "star", "Noncanonical domain rejection", "The suite rejects unknown, uppercase, duplicate, or wildcard-mixed authorized-domain declarations.", ["fixture.domains.rejects-noncanonical", "fixture.domains.rejects-unknown-domain", "fixture.domains.rejects-uppercase-domain", "fixture.domains.rejects-duplicate-domain", "fixture.domains.rejects-wildcard-mixed"], hasCases("fixture.domains.rejects-noncanonical", "fixture.domains.rejects-unknown-domain", "fixture.domains.rejects-uppercase-domain", "fixture.domains.rejects-duplicate-domain", "fixture.domains.rejects-wildcard-mixed")),
  check("REQ-2.2.2-05", "2.2.2", "star", "DID and package metadata consistency", "The suite checks resource ID, DID document ID, credential subject, credential domains, resource metadata, subject-control challenge, and package metadata consistency.", ["fixture.registrar.rejects-did-mismatch", "fixture.registrar.rejects-credential-subject-mismatch", "fixture.registrar.rejects-credential-domain-mismatch", "fixture.registrar.rejects-package-hash-mismatch", "fixture.registrar.rejects-subject-control-challenge-mismatch", "fixture.registrar.rejects-incomplete-metadata"], hasCases("fixture.registrar.rejects-did-mismatch", "fixture.registrar.rejects-credential-subject-mismatch", "fixture.registrar.rejects-credential-domain-mismatch", "fixture.registrar.rejects-package-hash-mismatch", "fixture.registrar.rejects-subject-control-challenge-mismatch", "fixture.registrar.rejects-incomplete-metadata")),
  check("REQ-2.2.2-06", "2.2.2", "hash", "Domain set source", "The suite uses a bundled authorized-domain taxonomy with a frozen snapshot hash.", ["data/authorized_domain_taxonomy.v1.json", "fixtures/v1-alpha/manifest.json"], hasFiles("data/authorized_domain_taxonomy.v1.json", "fixtures/v1-alpha/manifest.json")),
  check("REQ-2.2.3-01", "2.2.3", "star", "Credential sample validation", "The suite validates credential issuer, credential subject, authorized domains, hash bindings, and proof/package completeness.", ["fixture.registrar.rejects-tampered-proof", "fixture.registrar.rejects-credential-subject-mismatch", "fixture.registrar.rejects-credential-domain-mismatch", "fixture.registrar.rejects-credential-hash-mismatch", "fixture.registrar.rejects-missing-credential-proof", "fixture.registrar.rejects-missing-package-proof"], hasCases("fixture.registrar.rejects-tampered-proof", "fixture.registrar.rejects-credential-subject-mismatch", "fixture.registrar.rejects-credential-domain-mismatch", "fixture.registrar.rejects-credential-hash-mismatch", "fixture.registrar.rejects-missing-credential-proof", "fixture.registrar.rejects-missing-package-proof")),

  check("REQ-2.3.1-01", "2.3.1", "star", "In-domain resource visibility", "Discovery fixtures expose active resources that match domain and lifecycle filters.", ["fixture.discovery.filters-by-domain-and-lifecycle"], hasCase("fixture.discovery.filters-by-domain-and-lifecycle")),
  check("REQ-2.3.1-02", "2.3.1", "star", "Out-of-domain resource invisibility", "Discovery fixtures hide or reject resources outside the Discovery node grant.", ["fixture.discovery.rejects-out-of-scope-query"], hasCase("fixture.discovery.rejects-out-of-scope-query")),
  check("REQ-2.3.1-03", "2.3.1", "star", "Empty result handling", "Discovery fixtures return stable empty results without false positives.", ["fixture.discovery.empty-results"], hasCase("fixture.discovery.empty-results")),
  check("REQ-2.3.1-04", "2.3.1", "star", "Illegal filter handling", "Discovery fixtures reject invalid authorization-domain, capability tag, resource type, protocol, limit, and short-query filters with controlled errors.", ["fixture.discovery.rejects-invalid-filter", "fixture.discovery.rejects-invalid-capability-tag", "fixture.discovery.rejects-invalid-resource-type", "fixture.discovery.rejects-invalid-protocol", "fixture.discovery.rejects-negative-limit", "fixture.discovery.rejects-oversized-limit", "fixture.discovery.rejects-too-short-query"], hasCases("fixture.discovery.rejects-invalid-filter", "fixture.discovery.rejects-invalid-capability-tag", "fixture.discovery.rejects-invalid-resource-type", "fixture.discovery.rejects-invalid-protocol", "fixture.discovery.rejects-negative-limit", "fixture.discovery.rejects-oversized-limit", "fixture.discovery.rejects-too-short-query")),
  check("REQ-2.3.2-01", "2.3.2", "star", "Filter boundary", "Discovery fixtures cover query text, resource type, protocol, authorized domains, capability tags, limit, and invalid filters.", ["fixtures/v1-alpha/discovery/*.json"], hasCases("fixture.discovery.filters-by-domain-and-lifecycle", "fixture.discovery.rejects-invalid-filter", "fixture.discovery.rejects-invalid-capability-tag", "fixture.discovery.rejects-invalid-resource-type", "fixture.discovery.rejects-invalid-protocol", "fixture.discovery.rejects-negative-limit", "fixture.discovery.rejects-oversized-limit", "fixture.discovery.rejects-too-short-query")),

  check("REQ-2.4.1-01", "2.4.1", "star", "DID document consistency sample", "The package includes DID document consistency samples for node and resource identities.", ["fixture.node.identity-consistent", "fixture.node.rejects-protocol-version-mismatch", "fixture.node.rejects-lifecycle-mismatch", "fixture.registrar.rejects-did-mismatch"], hasCases("fixture.node.identity-consistent", "fixture.node.rejects-protocol-version-mismatch", "fixture.node.rejects-lifecycle-mismatch", "fixture.registrar.rejects-did-mismatch")),
  check("REQ-2.4.1-02", "2.4.1", "star", "Authorization credential consistency sample", "The package includes credential consistency checks for node grants and resource registration packages.", ["fixture.node.identity-consistent", "fixture.node.rejects-lifecycle-mismatch", "fixture.registrar.rejects-tampered-proof"], hasCases("fixture.node.identity-consistent", "fixture.node.rejects-lifecycle-mismatch", "fixture.registrar.rejects-tampered-proof")),
  check("REQ-2.4.1-03", "2.4.1", "star", "Authorization status sample", "The package includes active, suspended, revoked, noncanonical, and unknown authorization-state samples.", ["fixture.lifecycle.active", "fixture.lifecycle.suspended", "fixture.lifecycle.revoked", "fixture.lifecycle.rejects-uppercase-active", "fixture.lifecycle.rejects-unknown-state"], hasCases("fixture.lifecycle.active", "fixture.lifecycle.suspended", "fixture.lifecycle.revoked", "fixture.lifecycle.rejects-uppercase-active", "fixture.lifecycle.rejects-unknown-state")),
  check("REQ-2.4.2-01", "2.4.2", "star", "Active state", "The lifecycle evaluator recognizes active authorization state and rejects noncanonical uppercase variants.", ["fixture.lifecycle.active", "fixture.lifecycle.rejects-uppercase-active"], hasCases("fixture.lifecycle.active", "fixture.lifecycle.rejects-uppercase-active")),
  check("REQ-2.4.2-02", "2.4.2", "star", "Suspended state", "The lifecycle evaluator recognizes suspended authorization state as inactive.", ["fixture.lifecycle.suspended"], hasCase("fixture.lifecycle.suspended")),
  check("REQ-2.4.2-03", "2.4.2", "star", "Revoked state", "The lifecycle evaluator recognizes revoked authorization state as inactive.", ["fixture.lifecycle.revoked"], hasCase("fixture.lifecycle.revoked")),

  check("REQ-2.5.1-01", "2.5.1", "star", "Sensitive information protection", "Reports redact tokens, cookies, passwords, private keys, API keys, database URLs, and local filesystem paths.", ["fixture.report.redacts-sensitive-evidence", "src/evidence/redact.ts"], hasCase("fixture.report.redacts-sensitive-evidence")),
  check("REQ-2.5.1-02", "2.5.1", "star", "Abnormal input handling", "The suite covers malformed JSON, oversized bodies, unsupported methods, missing required fields, empty bodies, wrong field types, and unsupported content types.", ["fixture.discovery.rejects-malformed-json", "fixture.discovery.rejects-oversized-body", "fixture.discovery.rejects-invalid-method", "fixture.discovery.rejects-missing-required-field", "fixture.discovery.rejects-empty-body", "fixture.discovery.rejects-wrong-query-type", "fixture.discovery.rejects-wrong-content-type"], hasCases("fixture.discovery.rejects-malformed-json", "fixture.discovery.rejects-oversized-body", "fixture.discovery.rejects-invalid-method", "fixture.discovery.rejects-missing-required-field", "fixture.discovery.rejects-empty-body", "fixture.discovery.rejects-wrong-query-type", "fixture.discovery.rejects-wrong-content-type")),

  check("REQ-2.6.1-01", "2.6.1", "hash", "CLI duration recording", "The generated report records per-case duration and total duration.", ["reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.json"], (ctx) => ctx.fixtureReport.summary.totalDurationMs >= 0 && ctx.fixtureReport.results.every((item) => typeof item.durationMs === "number")),
  check("REQ-2.6.1-02", "2.6.1", "star", "Repeated execution stability", "Repeated executions over the same fixed fixtures have no verdict drift.", ["reports/fixtures-v1-alpha/repeatability/repeatability-report.json"], (ctx) => ctx.repeatability.outcome === "pass" && ctx.repeatability.driftCount === 0),
  check("REQ-2.6.2-01", "2.6.2", "hash", "Baseline report archive", "The package generates JSON and Markdown reports under the reports directory.", ["reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.json", "reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.md"], (ctx) => ctx.fixtureReport.reportHash.startsWith("sha256:")),
  check("REQ-2.6.2-02", "2.6.2", "hash", "Baseline boundary", "The evaluation package documents that fixed baseline evaluation is separate from live-node admission.", ["EVALUATION_PACKAGE.md"], hasFile("EVALUATION_PACKAGE.md")),

  check("REQ-2.7.1-01", "2.7.1", "star", "JSON report", "The suite outputs a machine-readable JSON report.", ["reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.json"], (ctx) => ctx.fixtureReport.summary.total === ctx.fixtureManifest.cases.length + 1),
  check("REQ-2.7.1-02", "2.7.1", "star", "Markdown report", "The suite outputs a human-readable Markdown report.", ["reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.md"], hasFile("src/report/markdown.ts")),
  check("REQ-2.7.1-03", "2.7.1", "star", "Report sections", "Reports include metadata, summary, scope boundary, independence statement, case results, and remediation/retest guidance.", ["src/report/markdown.ts", "src/report/model.ts"], hasFiles("src/report/markdown.ts", "src/report/model.ts")),
  check("REQ-2.7.1-04", "2.7.1", "star", "Suite evaluation conclusion", "The suite emits a binary package-level pass/fail conclusion.", ["reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.json"], (ctx) => ["pass", "fail"].includes(ctx.fixtureReport.summary.outcome) && ["pass", "conditional-pass", "fail"].includes(ctx.fixtureReport.summary.conclusion)),
  check("REQ-2.7.2-01", "2.7.2", "star", "Same-rule execution", "The evaluation command runs the same test, fixture, repeatability, requirement, and build rules.", ["package.json"], (ctx) => Boolean(ctx.packageJson.scripts?.["evaluation:check"]?.includes("requirements:check"))),
  check("REQ-2.7.2-02", "2.7.2", "star", "Reproducible experiment", "The fixture package hash and taxonomy snapshot hash make the fixed evaluation reproducible.", ["reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.json"], (ctx) => Boolean(ctx.fixtureReport.fixtures?.packageHash.startsWith("sha256:") && ctx.fixtureReport.fixtures.taxonomySnapshotHash.startsWith("sha256:"))),
  check("REQ-2.7.2-03", "2.7.2", "hash", "Evidence integrity", "Every result item records evidence and explicit binary verdict fields.", ["reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.json"], reportHasBinaryVerdicts),
  check("REQ-2.7.2-04", "2.7.2", "hash", "Independence statement", "The package states that fixed-fixture evaluation does not require production credentials or production service access.", ["EVALUATION_PACKAGE.md", "reports/fixtures-v1-alpha/closed-loop-fixture-evaluation/report.md"], hasFile("EVALUATION_PACKAGE.md")),
  check("REQ-2.7.2-05", "2.7.2", "star", "Transparent determination rules", "Each fixture case records evaluator name, expected outcome, input, expected output, and requirement text.", ["fixtures/v1-alpha/manifest.json", "fixtures/v1-alpha/case-matrix.md", "fixtures/v1-alpha/requirements-traceability-matrix.md"], (ctx) => hasFile("fixtures/v1-alpha/requirements-traceability-matrix.md")(ctx) && ctx.fixtureManifest.cases.every((item) => Boolean(item.evaluator && item.expectedOutcome && item.input && item.expected && item.requirement))),
];

function check(
  id: string,
  section: string,
  importance: RequirementCheck["importance"],
  title: string,
  requirement: string,
  evidence: string[],
  verify: RequirementCheck["verify"],
): RequirementCheck {
  return { id, section, importance, title, requirement, evidence, verify };
}

function hasCase(id: string): (context: RequirementCheckContext) => boolean {
  return (context) => context.fixtureManifest.cases.some((item) => item.id === id)
    && context.fixtureReport.results.some((item) => item.id === id && item.verdict === "PASS" && item.passed);
}

function hasCases(...ids: string[]): (context: RequirementCheckContext) => boolean {
  return (context) => ids.every((id) => hasCase(id)(context));
}

function hasFile(file: string): (context: RequirementCheckContext) => boolean {
  return (context) => context.existingFiles.has(file);
}

function hasFiles(...files: string[]): (context: RequirementCheckContext) => boolean {
  return (context) => files.every((file) => context.existingFiles.has(file));
}

function scriptsUseTs(context: RequirementCheckContext): boolean {
  const scripts = Object.values(context.packageJson.scripts ?? {});
  return scripts.some((script) => script.includes("tsx scripts/")) && scripts.every((script) => !script.toLowerCase().includes("powershell"));
}

function reportHasBinaryVerdicts(context: RequirementCheckContext): boolean {
  return context.fixtureReport.results.every((item) => (item.verdict === "PASS" || item.verdict === "FAIL") && typeof item.passed === "boolean");
}
