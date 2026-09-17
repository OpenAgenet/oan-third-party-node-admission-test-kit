# V1-alpha Fixed Fixture Case Matrix

This matrix is the contract used by independent evaluators. The target of the
evaluation is the test kit, not a live OAN node. Each case is offline,
deterministic, and must produce an explicit `PASS` or `FAIL` verdict in the
generated JSON and Markdown reports.

| Case ID | Level | Fixture | Expected fixture outcome | What the evaluator verifies |
| --- | --- | --- | --- | --- |
| `fixture.config.endpoint-resolution` | mandatory | `configs/reference-registrar.local.json` | valid | `baseUrl` can derive health and role endpoints and record the resolved values in report evidence. |
| `fixture.node.identity-consistent` | mandatory | `node/node-identity.consistent.json` | valid | Node config, DID document, mock status, and VC agree on node DID, role, endpoint, protocol version, lifecycle, and authorized domains. |
| `fixture.node.rejects-role-mismatch` | mandatory | `node/node-identity.role-mismatch.json` | invalid | A role mismatch across node identity materials is rejected with `NODE_IDENTITY_MISMATCH`. |
| `fixture.node.rejects-did-mismatch` | mandatory | `node/node-identity.did-mismatch.json` | invalid | A DID mismatch across node identity materials is rejected with `NODE_IDENTITY_MISMATCH`. |
| `fixture.node.rejects-endpoint-mismatch` | mandatory | `node/node-identity.endpoint-mismatch.json` | invalid | An endpoint mismatch across node identity materials is rejected with `NODE_IDENTITY_MISMATCH`. |
| `fixture.node.rejects-domain-mismatch` | mandatory | `node/node-identity.domain-mismatch.json` | invalid | An authorized-domain mismatch across node identity materials is rejected with `NODE_AUTHORIZED_DOMAINS_MISMATCH`. |
| `fixture.node.rejects-protocol-version-mismatch` | mandatory | `node/node-identity.protocol-version-mismatch.json` | invalid | A protocol version mismatch across node identity materials is rejected with `NODE_IDENTITY_MISMATCH`. |
| `fixture.node.rejects-lifecycle-mismatch` | mandatory | `node/node-identity.lifecycle-mismatch.json` | invalid | A lifecycle mismatch across node identity materials is rejected with `NODE_IDENTITY_MISMATCH`. |
| `fixture.registrar.accepts-valid-resource` | mandatory | `resources/registrar-resource.valid.json` | valid | A resource with consistent DID, metadata, VC subject, proof fields, active lifecycle, and covered `authorizedDomains` is accepted. |
| `fixture.registrar.rejects-out-of-scope-domain` | mandatory | `resources/registrar-resource.domain-out-of-scope.json` | invalid | A Registrar grant that lacks the resource domain causes deterministic rejection with `DOMAIN_OUT_OF_SCOPE`. |
| `fixture.registrar.rejects-did-mismatch` | mandatory | `resources/registrar-resource.did-mismatch.json` | invalid | `resourceId`, DID document id, and VC subject binding cannot diverge. |
| `fixture.registrar.rejects-credential-subject-mismatch` | mandatory | `resources/registrar-resource.credential-subject-mismatch.json` | invalid | A credential subject id that differs from the submitted resource id is rejected. |
| `fixture.registrar.rejects-credential-domain-mismatch` | mandatory | `resources/registrar-resource.credential-domain-mismatch.json` | invalid | Credential subject authorized domains must match resource DID metadata domains. |
| `fixture.registrar.rejects-package-hash-mismatch` | mandatory | `resources/registrar-resource.package-hash-mismatch.json` | invalid | DID metadata `packageInfo.packageHash` must match the submitted `packageHash`, following the OAN resource package binding model. |
| `fixture.registrar.rejects-subject-control-challenge-mismatch` | mandatory | `resources/registrar-resource.subject-control-challenge-mismatch.json` | invalid | `subjectControlProof.challenge` must bind the resource DID, DID document hash, and `resource-registration` purpose. |
| `fixture.registrar.rejects-missing-controller-authorization-proof` | mandatory | `resources/registrar-resource.missing-controller-authorization-proof.json` | invalid | External `controllerDid` authority requires `controllerAuthorizationProof`. |
| `fixture.registrar.rejects-controller-authorization-mismatch` | mandatory | `resources/registrar-resource.controller-authorization-mismatch.json` | invalid | `controllerAuthorizationProof` must bind the declared controller DID, resource DID, hashes, Registrar DID, and verification method. |
| `fixture.registrar.rejects-incomplete-metadata` | mandatory | `resources/registrar-resource.metadata-incomplete.json` | invalid | Required resource DID metadata such as `resourceType` and `protocolBindings` cannot be omitted. |
| `fixture.registrar.rejects-inactive-lifecycle` | mandatory | `resources/registrar-resource.lifecycle-suspended.json` | invalid | Registrar resource-submission checks reject inactive lifecycle states. |
| `fixture.registrar.rejects-tampered-proof` | mandatory | `resources/registrar-resource.tampered-proof.json` | invalid | Credential issuer or resource proof inconsistency is rejected. |
| `fixture.registrar.rejects-missing-credential-proof` | mandatory | `resources/registrar-resource.missing-credential-proof.json` | invalid | A package without credential proof is rejected with `RESOURCE_PROOF_INCOMPLETE`. |
| `fixture.registrar.rejects-missing-package-proof` | mandatory | `resources/registrar-resource.missing-package-proof.json` | invalid | A package without `packageProof` is rejected with `RESOURCE_PROOF_INCOMPLETE`. |
| `fixture.registrar.rejects-credential-hash-mismatch` | mandatory | `resources/registrar-resource.credential-hash-mismatch.json` | invalid | Resource registration VC subject hash fields must remain bound to the submitted DID document, metadata, and package hashes. |
| `fixture.crypto.accepts-valid-signature` | mandatory | `crypto/resource-registration-signature.valid.json` | valid | A fixed Ed25519 payload, public key, and signature sample verifies successfully. |
| `fixture.crypto.rejects-tampered-payload` | mandatory | `crypto/resource-registration-signature.invalid-tampered-payload.json` | invalid | A tampered payload with the same public key and signature is rejected deterministically. |
| `fixture.governance.accepts-active-registrar-authorization` | mandatory | `governance/registrar-authorization.active.snapshot.json` | valid | An active Registrar authorization snapshot is recognized as valid offline evidence. |
| `fixture.governance.rejects-revoked-discovery-authorization` | mandatory | `governance/discovery-authorization.revoked.snapshot.json` | invalid | A revoked Discovery authorization snapshot is rejected deterministically. |
| `fixture.provenance.records-public-source` | mandatory | `provenance/derived-fixture-source.json` | valid | A provenance record captures generation source, commit, redaction policy, and public-only output policy without secret material. |
| `fixture.domains.parent-covers-child` | mandatory | `domains/domain-rule.parent-covers-child.json` | valid | A first-level authorized domain covers its second-level descendant. |
| `fixture.domains.child-does-not-cover-sibling` | mandatory | `domains/domain-rule.child-does-not-cover-sibling.json` | invalid | A second-level authorized domain does not cover a sibling domain. |
| `fixture.domains.rejects-noncanonical` | mandatory | `domains/domain-rule.rejects-noncanonical.json` | invalid | Noncanonical domain lists, including uppercase, duplicate, or wildcard-mixed declarations, are rejected. |
| `fixture.domains.rejects-unknown-domain` | mandatory | `domains/domain-rule.rejects-unknown-domain.json` | invalid | Unknown domain ids are rejected against the frozen authorized-domain taxonomy. |
| `fixture.domains.rejects-uppercase-domain` | mandatory | `domains/domain-rule.rejects-uppercase-domain.json` | invalid | Uppercase domain ids are rejected rather than silently normalized. |
| `fixture.domains.rejects-duplicate-domain` | mandatory | `domains/domain-rule.rejects-duplicate-domain.json` | invalid | Duplicate domain ids are rejected deterministically. |
| `fixture.domains.rejects-wildcard-mixed` | mandatory | `domains/domain-rule.rejects-wildcard-mixed.json` | invalid | Wildcard grants cannot be mixed with concrete domain ids. |
| `fixture.domains.child-does-not-cover-parent` | mandatory | `domains/domain-rule.child-does-not-cover-parent.json` | invalid | A second-level authorized domain does not cover its parent domain. |
| `fixture.domains.rejects-empty-grant` | mandatory | `domains/domain-rule.empty-grant.json` | invalid | An empty holder grant is rejected as an invalid authorized-domain declaration. |
| `fixture.discovery.filters-by-domain-and-lifecycle` | mandatory | `discovery/discovery-query.visibility.json` | valid | Discovery excludes out-of-domain, suspended, revoked, protocol-mismatched, resource-type-mismatched, and tag-mismatched resources. |
| `fixture.discovery.rejects-out-of-scope-query` | mandatory | `discovery/discovery-query.domain-out-of-scope.json` | invalid | Discovery query domains outside the node grant are rejected with `QUERY_DOMAIN_OUT_OF_SCOPE`. |
| `fixture.discovery.empty-results` | mandatory | `discovery/discovery-query.empty-results.json` | valid | A no-match Discovery query returns a stable empty result set without false positives. |
| `fixture.discovery.capability-any-match` | mandatory | `discovery/discovery-query.capability-any-match.json` | valid | Capability-tag filtering follows the current OAN keyword Discovery behavior: any requested tag can match. |
| `fixture.discovery.rejects-invalid-filter` | mandatory | `discovery/discovery-query.invalid-filter.json` | invalid | Invalid Discovery filters return controlled validation errors. |
| `fixture.discovery.rejects-invalid-capability-tag` | mandatory | `discovery/discovery-query.invalid-capability-tag.json` | invalid | Unsupported capability tag filters are rejected with `CAPABILITY_TAG_INVALID`. |
| `fixture.discovery.rejects-invalid-resource-type` | mandatory | `discovery/discovery-query.invalid-resource-type.json` | invalid | Unsupported resource type filters are rejected with `RESOURCE_TYPE_INVALID`. |
| `fixture.discovery.rejects-invalid-protocol` | mandatory | `discovery/discovery-query.invalid-protocol.json` | invalid | Unsupported protocol filters are rejected with `PROTOCOL_INVALID`. |
| `fixture.discovery.rejects-negative-limit` | mandatory | `discovery/discovery-query.negative-limit.json` | invalid | Negative `limit` values are rejected with `LIMIT_INVALID`. |
| `fixture.discovery.rejects-oversized-limit` | mandatory | `discovery/discovery-query.oversized-limit.json` | invalid | Oversized `limit` values are rejected with `LIMIT_INVALID`. |
| `fixture.discovery.rejects-too-short-query` | mandatory | `discovery/discovery-query.too-short.json` | invalid | Too-short query text is rejected with `QUERY_TOO_SHORT`. |
| `fixture.lifecycle.active` | mandatory | `lifecycle/lifecycle.active.json` | valid | `active` is recognized as a valid lifecycle state. |
| `fixture.lifecycle.suspended` | mandatory | `lifecycle/lifecycle.suspended.json` | invalid | `suspended` is recognized as an inactive lifecycle state. |
| `fixture.lifecycle.revoked` | mandatory | `lifecycle/lifecycle.revoked.json` | invalid | `revoked` is recognized as an inactive lifecycle state. |
| `fixture.lifecycle.rejects-uppercase-active` | mandatory | `lifecycle/lifecycle.uppercase-active.json` | invalid | Uppercase lifecycle values are rejected as noncanonical. |
| `fixture.lifecycle.rejects-unknown-state` | mandatory | `lifecycle/lifecycle.unknown.json` | invalid | Unknown lifecycle values are rejected deterministically. |
| `fixture.discovery.rejects-malformed-json` | mandatory | `requests/discovery-request.malformed-json.json` | invalid | Malformed request bodies are rejected with a controlled reason code. |
| `fixture.discovery.rejects-oversized-body` | mandatory | `requests/discovery-request.too-large.json` | invalid | Oversized request bodies are rejected with a controlled reason code. |
| `fixture.discovery.rejects-invalid-method` | mandatory | `requests/discovery-request.invalid-method.json` | invalid | Unsupported HTTP methods are rejected with a controlled reason code. |
| `fixture.discovery.rejects-missing-required-field` | mandatory | `requests/discovery-request.missing-required-field.json` | invalid | Missing required query fields are rejected with a controlled reason code. |
| `fixture.discovery.rejects-empty-body` | mandatory | `requests/discovery-request.empty-body.json` | invalid | Empty request bodies are rejected with a controlled reason code. |
| `fixture.discovery.rejects-wrong-query-type` | mandatory | `requests/discovery-request.wrong-query-type.json` | invalid | Non-string query fields are rejected with a controlled reason code. |
| `fixture.discovery.rejects-wrong-content-type` | mandatory | `requests/discovery-request.wrong-content-type.json` | invalid | Unsupported content types are rejected with a controlled reason code. |
| `fixture.report.redacts-sensitive-evidence` | mandatory | `security/sensitive-evidence.json` | valid | Report evidence redaction removes secret-bearing fields, database URLs, and local filesystem paths. |

The V1-alpha package intentionally avoids Root, chain, CDN, and Trust Indexer
integration requirements. Those can be introduced only after the live admission
interfaces are fixed and the evaluation scope is expanded beyond this first
third-party assessment.

Every manifest case must reference both an input fixture and an expected-output
fixture. The evaluator checks expected outcome and expected reason code.
