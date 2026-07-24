# V1-alpha Requirement Traceability Matrix

This matrix links the 49 executable requirement checks to the fixed evidence
used by the offline V1-alpha evaluation package. The target remains the test
kit itself, not a live Registrar, Discovery, Root, chain, indexer, or production
service.

| Requirement check | Requirement test file | Primary executable evidence | Report evidence |
| --- | --- | --- | --- |
| `REQ-2.1.1-01-测试对象边界` | `tests/requirements/2.1.1-1-evaluation-target-boundary.test.ts` | `EVALUATION_PACKAGE.md`, `README.md` | Requirement report verdict `PASS` |
| `REQ-2.1.1-02-固定fixtures测评模式` | `tests/requirements/2.1.1-2-fixed-fixture-mode.test.ts` | `fixtures/v1-alpha/manifest.json` | Fixture manifest self-check `PASS` |
| `REQ-2.1.1-03-跨平台运行` | `tests/requirements/2.1.1-3-cross-platform-runtime.test.ts` | `package.json`, `scripts/*.ts` | Requirement report verdict `PASS` |
| `REQ-2.1.1-04-配置文件驱动` | `tests/requirements/2.1.1-4-configuration-driven-execution.test.ts` | `fixtures/v1-alpha/configs/reference-registrar.local.json`, `fixtures/v1-alpha/configs/reference-discovery.local.json` | Requirement report verdict `PASS` |
| `REQ-2.1.1-05-baseUrl与显式端点解析` | `tests/requirements/2.1.1-5-base-url-endpoint-resolution.test.ts` | `fixture.config.endpoint-resolution` | Fixture report case verdict `PASS` |
| `REQ-2.1.1-06-信任边界说明` | `tests/requirements/2.1.1-6-trust-boundary-statement.test.ts` | `EVALUATION_PACKAGE.md` | Requirement report verdict `PASS` |
| `REQ-2.1.1-07-测评结论边界` | `tests/requirements/2.1.1-7-conclusion-boundary.test.ts` | Fixture report summary | Fixture report outcome `pass` |
| `REQ-2.1.2-01-标准阳性fixtures` | `tests/requirements/2.1.2-1-positive-fixtures.test.ts` | `fixture.registrar.accepts-valid-resource`, `fixture.discovery.filters-by-domain-and-lifecycle` | Fixture report case verdicts `PASS` |
| `REQ-2.1.2-02-标准阴性fixtures` | `tests/requirements/2.1.2-2-negative-fixtures.test.ts` | `fixture.registrar.rejects-out-of-scope-domain`, `fixture.discovery.rejects-invalid-filter` | Expected-invalid fixture verdicts `PASS` |
| `REQ-2.1.2-03-同版本复测` | `tests/requirements/2.1.2-3-same-version-retest.test.ts` | Repeatability evaluation | Repeatability report outcome `pass`, drift `0` |
| `REQ-2.1.2-04-fixtures-mock测试方式` | `tests/requirements/2.1.2-4-fixtures-mock-evaluation.test.ts` | `fixtures/v1-alpha/mock-responses/health.ok.json` | Requirement report verdict `PASS` |
| `REQ-2.1.2-05-版本冻结` | `tests/requirements/2.1.2-5-version-freeze.test.ts` | Manifest version and taxonomy hash | Requirement report verdict `PASS` |
| `REQ-2.1.3-01-稳定用例编号` | `tests/requirements/2.1.3-1-stable-case-identifiers.test.ts` | Manifest case IDs | Requirement report verdict `PASS` |
| `REQ-2.1.3-02-用例分级` | `tests/requirements/2.1.3-2-case-level.test.ts` | Manifest case levels | Requirement report verdict `PASS` |
| `REQ-2.1.3-03-用例期望可审计` | `tests/requirements/2.1.3-3-auditable-expected-result.test.ts` | Expected-output files and binary case verdicts | Fixture report case verdicts `PASS`/`FAIL` |
| `REQ-2.2.1-01-身份一致性规则` | `tests/requirements/2.2.1-1-identity-consistency-rule.test.ts` | `fixture.node.identity-consistent`, role/DID/endpoint/domain/protocolVersion/lifecycle mismatch fixtures | Fixture report case verdicts `PASS` |
| `REQ-2.2.2-01-域内资源样例` | `tests/requirements/2.2.2-1-in-domain-resource-sample.test.ts` | `fixture.registrar.accepts-valid-resource` | Fixture report case verdict `PASS` |
| `REQ-2.2.2-02-域外资源样例` | `tests/requirements/2.2.2-2-out-of-domain-resource-sample.test.ts` | `fixture.registrar.rejects-out-of-scope-domain`, `fixture.domains.rejects-empty-grant` | Expected-invalid fixture verdicts `PASS` |
| `REQ-2.2.2-03-父子域覆盖关系` | `tests/requirements/2.2.2-3-parent-child-domain-coverage.test.ts` | Parent-child, child-sibling, child-parent domain fixtures | Fixture report case verdicts `PASS` |
| `REQ-2.2.2-04-非规范域拒绝` | `tests/requirements/2.2.2-4-noncanonical-domain-rejection.test.ts` | Unknown, uppercase, duplicate, wildcard-mixed domain fixtures | Expected-invalid fixture verdicts `PASS` |
| `REQ-2.2.2-05-DID与包元数据一致性` | `tests/requirements/2.2.2-5-did-package-metadata-consistency.test.ts` | Resource DID, credential subject/domain, package hash, subject-control challenge, incomplete metadata fixtures | Fixture report case verdicts `PASS` |
| `REQ-2.2.2-06-域集合来源` | `tests/requirements/2.2.2-6-domain-set-source.test.ts` | `data/authorized_domain_taxonomy.v1.json`, manifest taxonomy hash | Requirement report verdict `PASS` |
| `REQ-2.2.3-01-凭证样例校验` | `tests/requirements/2.2.3-1-credential-sample-validation.test.ts` | Issuer, subject, domain, credential hash binding, credential proof, package proof, crypto signature, and governance snapshot fixtures | Fixture report case verdicts `PASS` |
| `REQ-2.3.1-01-域内资源可见样例` | `tests/requirements/2.3.1-1-in-domain-resource-visibility.test.ts` | `fixture.discovery.filters-by-domain-and-lifecycle` | Visible/hidden resource evidence |
| `REQ-2.3.1-02-域外资源不可见样例` | `tests/requirements/2.3.1-2-out-of-domain-resource-invisibility.test.ts` | `fixture.discovery.rejects-out-of-scope-query` | Expected-invalid fixture verdict `PASS` |
| `REQ-2.3.1-03-空结果处理样例` | `tests/requirements/2.3.1-3-empty-result-handling.test.ts` | `fixture.discovery.empty-results` | Empty visible resource evidence |
| `REQ-2.3.1-04-非法过滤条件样例` | `tests/requirements/2.3.1-4-illegal-filter-handling.test.ts` | Invalid domain/tag/type/protocol/limit/short-query fixtures | Expected-invalid fixture verdicts `PASS` |
| `REQ-2.3.2-01-过滤条件边界` | `tests/requirements/2.3.2-1-filter-boundary.test.ts` | Discovery visibility and filter-boundary fixtures | Fixture report case verdicts `PASS` |
| `REQ-2.4.1-01-DID文档一致性样例` | `tests/requirements/2.4.1-1-did-document-consistency-sample.test.ts` | Node DID, protocolVersion, lifecycle, resource DID fixtures | Fixture report case verdicts `PASS` |
| `REQ-2.4.1-02-授权凭证一致性样例` | `tests/requirements/2.4.1-2-authorization-credential-consistency-sample.test.ts` | Node credential, resource credential package, crypto signature, and governance snapshot fixtures | Fixture report case verdicts `PASS` |
| `REQ-2.4.1-03-授权状态样例` | `tests/requirements/2.4.1-3-authorization-status-sample.test.ts` | Active, suspended, revoked, uppercase, unknown lifecycle, and governance snapshot fixtures | Fixture report case verdicts `PASS` |
| `REQ-2.4.2-01-active状态样例` | `tests/requirements/2.4.2-1-active-state.test.ts` | `fixture.lifecycle.active`, `fixture.lifecycle.rejects-uppercase-active` | Fixture report case verdicts `PASS` |
| `REQ-2.4.2-02-suspended状态样例` | `tests/requirements/2.4.2-2-suspended-state.test.ts` | `fixture.lifecycle.suspended` | Expected-invalid fixture verdict `PASS` |
| `REQ-2.4.2-03-revoked状态样例` | `tests/requirements/2.4.2-3-revoked-state.test.ts` | `fixture.lifecycle.revoked` | Expected-invalid fixture verdict `PASS` |
| `REQ-2.5.1-01-敏感信息保护` | `tests/requirements/2.5.1-1-sensitive-information-protection.test.ts` | `fixture.report.redacts-sensitive-evidence` | Redacted evidence in fixture report |
| `REQ-2.5.1-02-异常输入处理` | `tests/requirements/2.5.1-2-abnormal-input-handling.test.ts` | Malformed JSON, oversized body, method, missing field, empty body, wrong type, wrong content-type fixtures | Expected-invalid fixture verdicts `PASS` |
| `REQ-2.6.1-01-CLI执行耗时记录` | `tests/requirements/2.6.1-1-cli-duration-recording.test.ts` | Generated fixture report durations | Fixture report duration fields |
| `REQ-2.6.1-02-重复运行稳定性` | `tests/requirements/2.6.1-2-repeated-execution-stability.test.ts` | Repeatability script | Repeatability report outcome `pass`, drift `0` |
| `REQ-2.6.2-01-基线报告归档` | `tests/requirements/2.6.2-1-baseline-report-archive.test.ts` | JSON and Markdown report generation | Report hash `sha256:*` |
| `REQ-2.6.2-02-基线边界` | `tests/requirements/2.6.2-2-baseline-boundary.test.ts` | `EVALUATION_PACKAGE.md` | Requirement report verdict `PASS` |
| `REQ-2.7.1-01-JSON报告` | `tests/requirements/2.7.1-1-json-report.test.ts` | Generated JSON report | Summary total equals manifest cases plus manifest self-check |
| `REQ-2.7.1-02-Markdown报告` | `tests/requirements/2.7.1-2-markdown-report.test.ts` | Markdown report generator | Requirement report verdict `PASS` |
| `REQ-2.7.1-03-报告章节` | `tests/requirements/2.7.1-3-report-sections.test.ts` | Report model and Markdown generator | Requirement report verdict `PASS` |
| `REQ-2.7.1-04-套件测评结论` | `tests/requirements/2.7.1-4-suite-evaluation-conclusion.test.ts` | Fixture report summary | Binary suite outcome |
| `REQ-2.7.2-01-同规则执行` | `tests/requirements/2.7.2-1-same-rule-execution.test.ts` | `package.json` `evaluation:check` script | Requirement report verdict `PASS` |
| `REQ-2.7.2-02-可复现实验` | `tests/requirements/2.7.2-2-reproducible-experiment.test.ts` | Fixture package hash and taxonomy hash | Report hash evidence |
| `REQ-2.7.2-03-证据完整性` | `tests/requirements/2.7.2-3-evidence-integrity.test.ts` | Fixture report result evidence, crypto signature samples, governance snapshots, and provenance record | Binary verdict and evidence fields |
| `REQ-2.7.2-04-独立性声明` | `tests/requirements/2.7.2-4-independence-statement.test.ts` | `EVALUATION_PACKAGE.md`, Markdown report | Requirement report verdict `PASS` |
| `REQ-2.7.2-05-判定规则透明` | `tests/requirements/2.7.2-5-transparent-determination-rules.test.ts` | Manifest and case matrix | Manifest exposes evaluator, expected outcome, input, expected output, and rule text |
