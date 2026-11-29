// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { existsSync } from "node:fs";
import { createPublicKey, verify, type JsonWebKey } from "node:crypto";
import { join } from "node:path";
import { resolveEndpoint } from "../config/endpointResolver.js";
import type { NodeAdmissionConfig } from "../config/schema.js";
import { AuthorizedDomainSet } from "../domain/authorizedDomains.js";
import { loadBundledTaxonomy } from "../domain/taxonomy.js";
import { redactValue } from "../evidence/redact.js";
import type { TestCase } from "../cases/model.js";
import { fail, pass } from "../cases/model.js";
import type { FixtureCaseManifest, LoadedFixturePackage } from "./model.js";
import { readFixtureJson } from "./loadFixturePackage.js";

const domains = new AuthorizedDomainSet();
const OAN_RESOURCE_PROTOCOL_VERSION = "oan-resource-2026";
const CREDENTIAL_CONTEXT = [
  "https://www.w3.org/ns/credentials/v2",
  "https://www.openagenet.xyz/ns/credentials",
] as const;
const RESOURCE_REGISTRATION_SCHEMA = "https://www.openagenet.xyz/schemas/credentials/OANResourceRegistrationCredential.json";
const DID_OAN_PATTERN = /^did:oan:[A-Z0-9]{4}:[1-9A-HJ-NP-Za-km-z]{32}$/;
const RESOURCE_TYPE_BY_SUBJECT_CODE: Record<string, string> = {
  AG: "agent_service",
  SK: "skill",
  MC: "mcp_server",
  TL: "tool_api",
  IN: "infrastructure_node",
  OR: "organization",
  DV: "developer",
};

type ResourceFixture = {
  resourceId?: string;
  resourceType?: string;
  packageVersion?: string;
  didDocumentHash?: string;
  metadataHash?: string;
  packageHash?: string;
  hashAlgorithm?: string;
  metadata?: {
    resourceDid?: string;
    resourceType?: string;
    subjectType?: string;
    name?: string;
    description?: string;
    capabilityTags?: string[];
    authorizedDomains?: string[];
    protocolBindings?: unknown[];
    lifecycleState?: string;
    packageVersion?: string;
    packageHash?: string;
    metadataHash?: string;
    hashAlgorithm?: string;
  };
  didDocument?: {
    "@context"?: string[];
    id?: string;
    verificationMethod?: unknown[];
    authentication?: string[];
    assertionMethod?: string[];
    oanMetadata?: {
      subjectType?: string;
      resourceType?: string;
      authorizedDomains?: string[];
      resourceDescription?: {
        name?: string;
        description?: string;
        capabilityTags?: string[];
      };
      controllerDid?: string;
      publisherDid?: string;
      packageInfo?: {
        packageHash?: string;
        metadataHash?: string;
        hashAlgorithm?: string;
      };
      protocolBindings?: unknown[];
      lifecycleState?: string;
    };
  };
  registrar?: {
    nodeId?: string;
    expectedAuthorizedDomains?: string[];
  };
  credential?: {
    "@context"?: string[];
    id?: string;
    type?: string[];
    issuer?: string;
    validFrom?: string;
    credentialSchema?: {
      id?: string;
      type?: string;
    };
    credentialStatus?: {
      id?: string;
      type?: string;
      credentialId?: string;
      subjectDid?: string;
      issuerDid?: string;
    };
    proof?: {
      "@context"?: string[];
      type?: string;
      cryptosuite?: string;
      created?: string;
      verificationMethod?: string;
      proofPurpose?: string;
      proofValue?: string;
    };
    credentialSubject?: {
      id?: string;
      resourceDid?: string;
      resourceType?: string;
      didDocumentHash?: string;
      metadataHash?: string;
      packageHash?: string;
      packageVersion?: string;
      hashAlgorithm?: string;
      authorizedDomains?: string[];
      lifecycleState?: string;
    };
  };
  packageProof?: unknown;
  subjectControlProof?: {
    challenge?: {
      subjectDid?: string;
      didDocumentHash?: string;
      purpose?: string;
    };
    proof?: unknown;
  };
  controllerAuthorizationProof?: {
    challenge?: {
      resourceDid?: string;
      controllerDid?: string;
      publisherDid?: string;
      didDocumentHash?: string;
      metadataHash?: string;
      registrarDid?: string;
      purpose?: string;
      verificationMethod?: string;
    };
    controllerDidDocument?: {
      id?: string;
      verificationMethod?: { id?: string; controller?: string }[];
    };
    proof?: unknown;
  };
  expectedReasonCode?: string;
};

type DiscoveryFixture = {
  query?: {
    query?: string;
    text?: string;
    resourceType?: string;
    protocol?: string;
    authorizedDomains?: string[];
    capabilityTags?: string[];
    limit?: number;
    topK?: number;
  };
  allowedResourceTypes?: string[];
  allowedProtocols?: string[];
  allowedCapabilityTags?: string[];
  discovery?: {
    expectedAuthorizedDomains?: string[];
  };
  resources?: ResourceFixture[];
  expectedVisibleResourceIds?: string[];
  expectedHiddenResourceIds?: string[];
  expectedReasonCode?: string;
};

type NodeIdentityFixture = {
  config?: {
    nodeId?: string;
    role?: string;
    endpoint?: string;
    protocolVersion?: string;
    lifecycleState?: string;
    authorizedDomains?: string[];
  };
  didDocument?: {
    "@context"?: string[];
    id?: string;
    verificationMethod?: unknown[];
    authentication?: string[];
    assertionMethod?: string[];
    service?: { type?: string; serviceEndpoint?: string }[];
    oanMetadata?: {
      subjectType?: string;
      resourceType?: string;
      nodeRole?: string;
      protocolVersion?: string;
      lifecycleState?: string;
      authorizedDomains?: string[];
    };
  };
  mockStatus?: {
    nodeId?: string;
    role?: string;
    endpoint?: string;
    protocolVersion?: string;
    lifecycleState?: string;
    authorizedDomains?: string[];
  };
  credential?: {
    issuer?: string;
    credentialSubject?: {
      id?: string;
      role?: string;
      lifecycleState?: string;
      authorizedDomains?: string[];
      serviceEndpoint?: string;
    };
  };
  expectedReasonCode?: string;
};

type DomainRuleFixture = {
  holderDomains?: string[];
  requestedDomains?: string[];
  expectedReasonCode?: string;
};

type LifecycleFixture = {
  lifecycleState?: string;
  expectedValidity?: "valid" | "inactive";
  expectedReasonCode?: string;
};

type MalformedRequestFixture = {
  method?: string;
  contentType?: string;
  bodyBytes?: number;
  body?: unknown;
  maxBodyBytes?: number;
  expectedReasonCode?: string;
};

type CryptoSignatureFixture = {
  payload?: unknown;
  publicKeyJwk?: JsonWebKey;
  signature?: string;
  signatureEncoding?: "base64url";
  algorithm?: "Ed25519";
  expectedResult?: {
    valid?: boolean;
    reasonCode?: string;
  };
  expectedReasonCode?: string;
};

type GovernanceSnapshotFixture = {
  chain?: {
    network?: string;
    packageId?: string;
    objectId?: string;
    objectVersion?: string;
    transactionDigest?: string;
    eventDigest?: string;
    checkpoint?: string;
    queriedAt?: string;
  };
  node?: {
    did?: string;
    role?: "registrar" | "discovery" | "root";
    lifecycleState?: string;
    authorizedDomains?: string[];
  };
  credentialSubject?: {
    id?: string;
    role?: string;
    lifecycleState?: string;
    authorizedDomains?: string[];
  };
  expectedResult?: {
    valid?: boolean;
    reasonCode?: string;
  };
  expectedReasonCode?: string;
};

type ProvenanceFixture = {
  fixturePackage?: string;
  generatedAt?: string;
  generator?: string;
  sourceCommit?: string;
  source?: string;
  secretFileUsed?: boolean;
  secretFilePathStored?: boolean;
  privateKeyStored?: boolean;
  publicArtifactsOnly?: boolean;
  redactionPolicy?: string[];
  generatedFiles?: string[];
};

export function fixtureEvaluationCases(fixturePackage: LoadedFixturePackage): TestCase[] {
  return [
    manifestCase(fixturePackage),
    ...fixturePackage.manifest.cases.map((testCase) => toFixtureCase(fixturePackage, testCase)),
  ];
}

function manifestCase(fixturePackage: LoadedFixturePackage): TestCase {
  return {
    id: "fixture.manifest.valid",
    title: "Fixture manifest is complete and internally consistent",
    run: () => {
      const missing = fixturePackage.manifest.cases.flatMap((testCase) => [testCase.input, testCase.expected].filter((path): path is string => Boolean(path)))
        .filter((path) => !existsSync(join(fixturePackage.rootDir, path)));
      const duplicateIds = findDuplicates(fixturePackage.manifest.cases.map((testCase) => testCase.id));
      const casesWithoutExpected = fixturePackage.manifest.cases.filter((testCase) => !testCase.expected).map((testCase) => testCase.id);
      const expectedMismatches = fixturePackage.manifest.cases
        .filter((testCase) => testCase.expected)
        .flatMap((testCase) => {
          const expected = readFixtureJson<{ outcome?: string }>(fixturePackage, testCase.expected!);
          return expected.outcome === testCase.expectedOutcome ? [] : [{
            id: testCase.id,
            manifestOutcome: testCase.expectedOutcome,
            expectedOutcome: expected.outcome,
          }];
        });
      const taxonomy = loadBundledTaxonomy();
      const taxonomyMatches = taxonomy.snapshotHash === fixturePackage.manifest.taxonomy.snapshotHash;

      if (missing.length > 0 || duplicateIds.length > 0 || casesWithoutExpected.length > 0 || expectedMismatches.length > 0 || !taxonomyMatches) {
        return fail("fixture.manifest.valid", "Fixture manifest is complete and internally consistent", "The fixture package manifest is not self-consistent.", {
          missing,
          duplicateIds,
          casesWithoutExpected,
          expectedMismatches,
          bundledTaxonomyHash: taxonomy.snapshotHash,
          expectedTaxonomyHash: fixturePackage.manifest.taxonomy.snapshotHash,
        });
      }

      return pass("fixture.manifest.valid", "Fixture manifest is complete and internally consistent", "Manifest, file references, case IDs, and taxonomy hash are valid.", {
        packageId: fixturePackage.manifest.packageId,
        version: fixturePackage.manifest.version,
        caseCount: fixturePackage.manifest.cases.length,
        packageHash: fixturePackage.packageHash,
      });
    },
  };
}

function toFixtureCase(fixturePackage: LoadedFixturePackage, manifestCase: FixtureCaseManifest): TestCase {
  return {
    id: manifestCase.id,
    title: manifestCase.title,
    run: ({ config }) => {
      const evaluation = evaluateByName(config, fixturePackage, manifestCase);
      const expected = manifestCase.expected ? readFixtureJson<{ reasonCode?: string }>(fixturePackage, manifestCase.expected) : undefined;
      const matchesExpectation = evaluation.outcome === manifestCase.expectedOutcome && (!expected?.reasonCode || expected.reasonCode === evaluation.reasonCode);
      const evidence = {
        level: manifestCase.level,
        requirement: manifestCase.requirement,
        evaluator: manifestCase.evaluator,
        input: manifestCase.input,
        expected: manifestCase.expected,
        expectedOutcome: manifestCase.expectedOutcome,
        expectedReasonCode: expected?.reasonCode,
        actualOutcome: evaluation.outcome,
        reasonCode: evaluation.reasonCode,
        details: evaluation.details,
      };
      return matchesExpectation
        ? pass(manifestCase.id, manifestCase.title, `Fixture produced expected ${manifestCase.expectedOutcome.toUpperCase()} outcome.`, evidence)
        : fail(manifestCase.id, manifestCase.title, `Expected ${manifestCase.expectedOutcome}/${expected?.reasonCode ?? "*"}, got ${evaluation.outcome}/${evaluation.reasonCode}.`, evidence);
    },
  };
}

function evaluateByName(config: NodeAdmissionConfig, fixturePackage: LoadedFixturePackage, manifestCase: FixtureCaseManifest): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  switch (manifestCase.evaluator) {
    case "registrar.resource-submission":
      return evaluateRegistrarResource(fixturePackage, manifestCase.input);
    case "discovery.query-visibility":
      return evaluateDiscoveryQuery(fixturePackage, manifestCase.input);
    case "config.endpoint-resolution":
      return evaluateEndpointResolution(config);
    case "report.sensitive-redaction":
      return evaluateSensitiveRedaction(fixturePackage, manifestCase.input);
    case "node.identity-consistency":
      return evaluateNodeIdentity(fixturePackage, manifestCase.input);
    case "domain.rule":
      return evaluateDomainRule(fixturePackage, manifestCase.input);
    case "registrar.credential-package":
      return evaluateCredentialPackage(fixturePackage, manifestCase.input);
    case "lifecycle.state":
      return evaluateLifecycleState(fixturePackage, manifestCase.input);
    case "discovery.malformed-request":
      return evaluateMalformedDiscoveryRequest(fixturePackage, manifestCase.input);
    case "crypto.signed-artifact":
      return evaluateCryptoSignature(fixturePackage, manifestCase.input);
    case "governance.authorization-snapshot":
      return evaluateGovernanceSnapshot(fixturePackage, manifestCase.input);
    case "provenance.public-source-record":
      return evaluateProvenanceRecord(fixturePackage, manifestCase.input);
    default:
      return { outcome: "invalid", reasonCode: "UNKNOWN_EVALUATOR", details: { evaluator: manifestCase.evaluator } };
  }
}

function evaluateRegistrarResource(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson<ResourceFixture>(fixturePackage, inputPath);
  const metadata = input.didDocument?.oanMetadata;
  const resourceDomains = metadata?.authorizedDomains ?? [];
  const holderDomains = input.registrar?.expectedAuthorizedDomains ?? [];

  if (!isValidDidOan(input.resourceId)) {
    return invalid("DID_ID_INVALID", input.expectedReasonCode, { resourceId: input.resourceId });
  }
  if (input.didDocument?.id !== input.resourceId) {
    return invalid("DID_DOCUMENT_ID_MISMATCH", input.expectedReasonCode, { resourceId: input.resourceId, didDocumentId: input.didDocument?.id });
  }
  if (input.credential?.credentialSubject?.id && input.credential.credentialSubject.id !== input.resourceId) {
    return invalid("CREDENTIAL_SUBJECT_MISMATCH", input.expectedReasonCode, { resourceId: input.resourceId, subjectId: input.credential.credentialSubject.id });
  }
  if (!metadata?.resourceType || !metadata.protocolBindings || metadata.protocolBindings.length === 0) {
    return invalid("RESOURCE_METADATA_INCOMPLETE", input.expectedReasonCode);
  }
  const didDocumentValidation = validateResourceDidDocument(input.didDocument);
  if (didDocumentValidation) {
    return invalid(didDocumentValidation, input.expectedReasonCode);
  }
  if (!metadata.protocolBindings.every(isValidProtocolBinding)) {
    return invalid("PROTOCOL_BINDING_INVALID", input.expectedReasonCode, { protocolBindings: metadata.protocolBindings });
  }

  const validation = domains.validate(resourceDomains);
  if (!validation.ok) {
    return invalid("AUTHORIZED_DOMAINS_INVALID", input.expectedReasonCode, validation.errors);
  }
  if (!domains.covers(holderDomains, resourceDomains)) {
    return invalid("DOMAIN_OUT_OF_SCOPE", input.expectedReasonCode, { holderDomains, resourceDomains });
  }
  if (input.credential?.credentialSubject?.authorizedDomains && !sameStringSet(input.credential.credentialSubject.authorizedDomains, resourceDomains)) {
    return invalid("CREDENTIAL_DOMAIN_MISMATCH", input.expectedReasonCode, { credentialDomains: input.credential.credentialSubject.authorizedDomains, resourceDomains });
  }
  if (metadata.lifecycleState && metadata.lifecycleState !== "active") {
    return invalid("LIFECYCLE_INACTIVE", input.expectedReasonCode, { lifecycleState: metadata.lifecycleState });
  }
  const packageValidation = validateResourceSubmissionPackage(input);
  if (packageValidation) {
    return invalid(packageValidation, input.expectedReasonCode);
  }
  const credentialProfileValidation = validateCurrentResourceCredential(input);
  if (credentialProfileValidation) {
    return invalid(credentialProfileValidation, input.expectedReasonCode);
  }

  return { outcome: "valid", reasonCode: "RESOURCE_ACCEPTED" };
}

function evaluateDiscoveryQuery(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson<DiscoveryFixture>(fixturePackage, inputPath);
  const queryDomains = input.query?.authorizedDomains ?? [];
  const discoveryDomains = input.discovery?.expectedAuthorizedDomains ?? [];
  const validation = domains.validate(queryDomains);
  const query = input.query;

  if (!query) {
    return invalid("QUERY_REQUIRED", input.expectedReasonCode);
  }
  const queryText = query.query ?? query.text;
  if (!queryText || queryText.trim().length < 3) {
    return invalid("QUERY_TOO_SHORT", input.expectedReasonCode);
  }
  const limit = query.limit ?? query.topK;
  if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0 || limit > 100)) {
    return invalid("LIMIT_INVALID", input.expectedReasonCode, { limit });
  }
  if (query.resourceType && input.allowedResourceTypes && !input.allowedResourceTypes.includes(query.resourceType)) {
    return invalid("RESOURCE_TYPE_INVALID", input.expectedReasonCode, { resourceType: query.resourceType, allowedResourceTypes: input.allowedResourceTypes });
  }
  if (query.protocol && input.allowedProtocols && !input.allowedProtocols.includes(query.protocol)) {
    return invalid("PROTOCOL_INVALID", input.expectedReasonCode, { protocol: query.protocol, allowedProtocols: input.allowedProtocols });
  }
  const invalidTags = (query.capabilityTags ?? []).filter((tag) => input.allowedCapabilityTags && !input.allowedCapabilityTags.includes(tag));
  if (invalidTags.length > 0) {
    return invalid("CAPABILITY_TAG_INVALID", input.expectedReasonCode, { invalidTags, allowedCapabilityTags: input.allowedCapabilityTags });
  }
  if (!validation.ok) {
    return invalid("AUTHORIZED_DOMAINS_INVALID", input.expectedReasonCode, validation.errors);
  }
  if (!domains.covers(discoveryDomains, queryDomains)) {
    return invalid("QUERY_DOMAIN_OUT_OF_SCOPE", input.expectedReasonCode, { discoveryDomains, queryDomains });
  }

  const visible = (input.resources ?? [])
    .filter((resource) => {
      const metadata = resource.didDocument?.oanMetadata;
      const resourceDomains = metadata?.authorizedDomains ?? [];
      return metadata?.lifecycleState !== "suspended"
        && metadata?.lifecycleState !== "revoked"
        && !validateResourceDidDocument(resource.didDocument)
        && matchesQueryText(resource, queryText)
        && (!input.query?.resourceType || metadata?.resourceType === input.query.resourceType)
        && (!input.query?.protocol || hasProtocol(metadata?.protocolBindings, input.query.protocol))
        && hasCapabilityTags(metadata?.resourceDescription?.capabilityTags ?? [], input.query?.capabilityTags ?? [])
        && domains.covers(discoveryDomains, resourceDomains)
        && domains.covers(queryDomains, resourceDomains);
    })
    .map((resource) => resource.resourceId);

  const missingVisible = (input.expectedVisibleResourceIds ?? []).filter((id) => !visible.includes(id));
  const leakedHidden = (input.expectedHiddenResourceIds ?? []).filter((id) => visible.includes(id));

  if (missingVisible.length > 0 || leakedHidden.length > 0) {
    return invalid("DISCOVERY_VISIBILITY_MISMATCH", input.expectedReasonCode, { visible, missingVisible, leakedHidden });
  }

  return { outcome: "valid", reasonCode: "DISCOVERY_VISIBILITY_MATCHED", details: { visible } };
}

function evaluateEndpointResolution(config: NodeAdmissionConfig): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const health = resolveEndpoint(config, "health");
  const roleEndpoint = resolveEndpoint(config, config.node.role === "registrar" ? "registrar" : "discovery");
  return health && roleEndpoint
    ? { outcome: "valid", reasonCode: "ENDPOINTS_RESOLVED", details: { health, roleEndpoint } }
    : { outcome: "invalid", reasonCode: "ENDPOINTS_MISSING", details: { health, roleEndpoint } };
}

function evaluateNodeIdentity(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson<NodeIdentityFixture>(fixturePackage, inputPath);
  const metadata = input.didDocument?.oanMetadata;
  const serviceEndpoint = input.didDocument?.service?.[0]?.serviceEndpoint;
  const nodeDocumentValidation = validateNodeDidDocument(input);
  if (nodeDocumentValidation) {
    return invalid(nodeDocumentValidation, input.expectedReasonCode);
  }
  const comparisons = {
    nodeId: [input.config?.nodeId, input.didDocument?.id, input.mockStatus?.nodeId, input.credential?.credentialSubject?.id],
    role: [input.config?.role, metadata?.nodeRole, input.mockStatus?.role, input.credential?.credentialSubject?.role],
    protocolVersion: [input.config?.protocolVersion, metadata?.protocolVersion, input.mockStatus?.protocolVersion],
    lifecycleState: [input.config?.lifecycleState, metadata?.lifecycleState, input.mockStatus?.lifecycleState, input.credential?.credentialSubject?.lifecycleState],
    endpoint: [input.config?.endpoint, serviceEndpoint, input.mockStatus?.endpoint, input.credential?.credentialSubject?.serviceEndpoint],
  };
  const mismatches = Object.entries(comparisons).filter(([, values]) => !sameDefinedValues(values));
  if (mismatches.length > 0) {
    return invalid("NODE_IDENTITY_MISMATCH", input.expectedReasonCode, Object.fromEntries(mismatches));
  }
  if (!sameStringSet(input.config?.authorizedDomains ?? [], metadata?.authorizedDomains ?? [])
    || !sameStringSet(input.config?.authorizedDomains ?? [], input.mockStatus?.authorizedDomains ?? [])
    || !sameStringSet(input.config?.authorizedDomains ?? [], input.credential?.credentialSubject?.authorizedDomains ?? [])) {
    return invalid("NODE_AUTHORIZED_DOMAINS_MISMATCH", input.expectedReasonCode);
  }
  return { outcome: "valid", reasonCode: "NODE_IDENTITY_CONSISTENT" };
}

function evaluateDomainRule(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson<DomainRuleFixture>(fixturePackage, inputPath);
  const holderDomains = input.holderDomains ?? [];
  const requestedDomains = input.requestedDomains ?? [];
  const holderValidation = domains.validate(holderDomains);
  const requestValidation = domains.validate(requestedDomains);
  if (!holderValidation.ok || !requestValidation.ok) {
    return invalid("AUTHORIZED_DOMAINS_INVALID", input.expectedReasonCode, { holderValidation, requestValidation });
  }
  if (!domains.covers(holderDomains, requestedDomains)) {
    return invalid("DOMAIN_OUT_OF_SCOPE", input.expectedReasonCode, { holderDomains, requestedDomains });
  }
  return { outcome: "valid", reasonCode: "AUTHORIZED_DOMAINS_COVERED" };
}

function evaluateCredentialPackage(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson<ResourceFixture>(fixturePackage, inputPath);
  if (input.credential?.issuer !== input.registrar?.nodeId) {
    return invalid("CREDENTIAL_ISSUER_MISMATCH", input.expectedReasonCode, { issuer: input.credential?.issuer, registrar: input.registrar?.nodeId });
  }
  if (!input.credential?.proof || !input.packageProof) {
    return invalid("RESOURCE_PROOF_INCOMPLETE", input.expectedReasonCode);
  }
  const credentialProfileValidation = validateCurrentResourceCredential(input);
  if (credentialProfileValidation) {
    return invalid(credentialProfileValidation, input.expectedReasonCode);
  }
  const credentialValidation = validateResourceCredentialBinding(input);
  if (credentialValidation) {
    return invalid(credentialValidation, input.expectedReasonCode);
  }
  return { outcome: "valid", reasonCode: "RESOURCE_PROOF_COMPLETE" };
}

function evaluateLifecycleState(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson<LifecycleFixture>(fixturePackage, inputPath);
  if (input.lifecycleState === "active" && input.expectedValidity === "valid") {
    return { outcome: "valid", reasonCode: "LIFECYCLE_ACTIVE" };
  }
  if ((input.lifecycleState === "suspended" || input.lifecycleState === "revoked") && input.expectedValidity === "inactive") {
    return { outcome: "invalid", reasonCode: input.lifecycleState === "suspended" ? "LIFECYCLE_SUSPENDED" : "LIFECYCLE_REVOKED" };
  }
  if (input.lifecycleState && input.lifecycleState !== input.lifecycleState.toLowerCase()) {
    return invalid("LIFECYCLE_STATE_NONCANONICAL", input.expectedReasonCode, { lifecycleState: input.lifecycleState });
  }
  return invalid("LIFECYCLE_STATE_INVALID", input.expectedReasonCode, { lifecycleState: input.lifecycleState });
}

function evaluateMalformedDiscoveryRequest(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson<MalformedRequestFixture>(fixturePackage, inputPath);
  if (input.method && input.method !== "POST") {
    return invalid("METHOD_NOT_ALLOWED", input.expectedReasonCode, { method: input.method });
  }
  if (input.contentType && input.contentType !== "application/json") {
    return invalid("UNSUPPORTED_CONTENT_TYPE", input.expectedReasonCode, { contentType: input.contentType });
  }
  if ((input.bodyBytes ?? 0) > (input.maxBodyBytes ?? 262_144)) {
    return invalid("REQUEST_BODY_TOO_LARGE", input.expectedReasonCode, { bodyBytes: input.bodyBytes });
  }
  if (!input.body || typeof input.body !== "object") {
    return invalid("MALFORMED_JSON", input.expectedReasonCode);
  }
  if (!("query" in input.body)) {
    return invalid("REQUIRED_FIELD_MISSING", input.expectedReasonCode, { field: "query" });
  }
  if (typeof (input.body as { query?: unknown }).query !== "string") {
    return invalid("REQUIRED_FIELD_INVALID", input.expectedReasonCode, { field: "query" });
  }
  return { outcome: "valid", reasonCode: "REQUEST_ACCEPTABLE" };
}

function evaluateSensitiveRedaction(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson(fixturePackage, inputPath);
  const redacted = redactValue(input);
  const serialized = JSON.stringify(redacted);
  return serialized.includes("super-secret")
    || serialized.includes("private-key-fixture")
    || serialized.includes("BEGIN OPENSSH PRIVATE KEY")
    || serialized.includes("postgres://")
    || serialized.includes("mysql://")
    || serialized.includes("mongodb://")
    || serialized.includes("C:\\")
    || serialized.includes("/home/")
    || serialized.includes("/etc/")
    ? { outcome: "invalid", reasonCode: "SENSITIVE_DATA_EXPOSED", details: redacted }
    : { outcome: "valid", reasonCode: "SENSITIVE_DATA_REDACTED", details: redacted };
}

function evaluateCryptoSignature(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson<CryptoSignatureFixture>(fixturePackage, inputPath);
  if (input.algorithm !== "Ed25519" || input.signatureEncoding !== "base64url") {
    return invalid("CRYPTO_SIGNATURE_FORMAT_INVALID", input.expectedReasonCode, { algorithm: input.algorithm, signatureEncoding: input.signatureEncoding });
  }
  if (!input.payload || !input.publicKeyJwk || !input.signature) {
    return invalid("CRYPTO_SIGNATURE_SAMPLE_INCOMPLETE", input.expectedReasonCode);
  }

  let signatureValid = false;
  try {
    const key = createPublicKey({ key: input.publicKeyJwk, format: "jwk" });
    signatureValid = verify(null, Buffer.from(stableStringify(input.payload)), key, Buffer.from(input.signature, "base64url"));
  } catch (error) {
    return invalid("CRYPTO_SIGNATURE_VERIFICATION_ERROR", input.expectedReasonCode, error instanceof Error ? error.message : String(error));
  }

  const expectedValid = input.expectedResult?.valid ?? true;
  if (signatureValid !== expectedValid) {
    return invalid("CRYPTO_SIGNATURE_EXPECTATION_MISMATCH", input.expectedReasonCode, { signatureValid, expectedValid });
  }
  return signatureValid
    ? { outcome: "valid", reasonCode: input.expectedResult?.reasonCode ?? "CRYPTO_SIGNATURE_VALID", details: { algorithm: input.algorithm } }
    : invalid(input.expectedResult?.reasonCode ?? "CRYPTO_SIGNATURE_INVALID", input.expectedReasonCode, { signatureValid });
}

function evaluateGovernanceSnapshot(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson<GovernanceSnapshotFixture>(fixturePackage, inputPath);
  const node = input.node;
  const subject = input.credentialSubject;
  if (!input.chain?.network || !input.chain.packageId || !input.chain.transactionDigest || !input.chain.eventDigest) {
    return invalid("GOVERNANCE_SNAPSHOT_CHAIN_FIELDS_MISSING", input.expectedReasonCode, { chain: input.chain });
  }
  if (!isValidDidOan(node?.did)) {
    return invalid("DID_ID_INVALID", input.expectedReasonCode, { did: node?.did });
  }
  if (!node?.role || !subject?.role || node.role !== subject.role || node.did !== subject.id) {
    return invalid("GOVERNANCE_SUBJECT_MISMATCH", input.expectedReasonCode, { node, credentialSubject: subject });
  }
  if (node.lifecycleState !== "active" || subject.lifecycleState !== "active") {
    return invalid(node.lifecycleState === "revoked" || subject.lifecycleState === "revoked" ? "GOVERNANCE_NODE_REVOKED" : "GOVERNANCE_NODE_INACTIVE", input.expectedReasonCode, { node, credentialSubject: subject });
  }
  const nodeDomains = node.authorizedDomains ?? [];
  const subjectDomains = subject.authorizedDomains ?? [];
  const nodeDomainValidation = domains.validate(nodeDomains);
  const subjectDomainValidation = domains.validate(subjectDomains);
  if (!nodeDomainValidation.ok || !subjectDomainValidation.ok) {
    return invalid("AUTHORIZED_DOMAINS_INVALID", input.expectedReasonCode, { nodeDomainValidation, subjectDomainValidation });
  }
  if (!sameStringSet(nodeDomains, subjectDomains)) {
    return invalid("GOVERNANCE_AUTHORIZED_DOMAINS_MISMATCH", input.expectedReasonCode, { nodeDomains, subjectDomains });
  }
  return { outcome: "valid", reasonCode: input.expectedResult?.reasonCode ?? "GOVERNANCE_AUTHORIZATION_ACTIVE" };
}

function evaluateProvenanceRecord(fixturePackage: LoadedFixturePackage, inputPath: string): { outcome: "valid" | "invalid"; reasonCode: string; details?: unknown } {
  const input = readFixtureJson<ProvenanceFixture>(fixturePackage, inputPath);
  const requiredStrings = [input.fixturePackage, input.generatedAt, input.generator, input.sourceCommit, input.source];
  if (requiredStrings.some((value) => typeof value !== "string" || !value.trim())) {
    return invalid("PROVENANCE_FIELDS_MISSING", undefined, { input });
  }
  if (input.fixturePackage !== fixturePackage.manifest.packageId) {
    return invalid("PROVENANCE_PACKAGE_MISMATCH", undefined, { fixturePackage: input.fixturePackage, packageId: fixturePackage.manifest.packageId });
  }
  if (input.publicArtifactsOnly !== true || input.secretFileUsed !== false || input.secretFilePathStored !== false || input.privateKeyStored !== false) {
    return invalid("PROVENANCE_SECRET_POLICY_VIOLATION", undefined, { secretFileUsed: input.secretFileUsed, secretFilePathStored: input.secretFilePathStored, privateKeyStored: input.privateKeyStored, publicArtifactsOnly: input.publicArtifactsOnly });
  }
  const policy = input.redactionPolicy ?? [];
  if (policy.length < 3 || !policy.every((entry) => typeof entry === "string" && entry.trim().length > 0)) {
    return invalid("PROVENANCE_REDACTION_POLICY_INVALID", undefined, { policy });
  }
  const generatedFiles = input.generatedFiles ?? [];
  if (generatedFiles.length < 1 || !generatedFiles.every((entry) => typeof entry === "string" && entry.trim().length > 0)) {
    return invalid("PROVENANCE_GENERATED_FILES_INVALID", undefined, { generatedFiles });
  }
  if (input.generatedAt && Number.isNaN(Date.parse(input.generatedAt))) {
    return invalid("PROVENANCE_GENERATED_AT_INVALID", undefined, { generatedAt: input.generatedAt });
  }
  return { outcome: "valid", reasonCode: "PROVENANCE_PUBLIC_RECORD_VALID", details: { sourceCommit: input.sourceCommit, source: input.source } };
}

function invalid(reasonCode: string, expectedReasonCode?: string, details?: unknown): { outcome: "invalid"; reasonCode: string; details?: unknown } {
  return {
    outcome: "invalid",
    reasonCode,
    details: {
      expectedReasonCode,
      matchesExpectedReasonCode: expectedReasonCode ? expectedReasonCode === reasonCode : undefined,
      value: details,
    },
  };
}

function sameStringSet(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((value) => right.includes(value));
}

function sameDefinedValues(values: (string | undefined)[]): boolean {
  const defined = values.filter((value): value is string => Boolean(value));
  return defined.length > 0 && defined.every((value) => value === defined[0]);
}

function hasProtocol(protocolBindings: unknown[] | undefined, protocol: string): boolean {
  if (!protocolBindings || protocolBindings.length === 0) {
    return false;
  }
  return protocolBindings.some((binding) => {
    if (!binding || typeof binding !== "object") {
      return false;
    }
    return (binding as { protocol?: unknown }).protocol === protocol;
  });
}

function hasCapabilityTags(resourceTags: string[], queryTags: string[]): boolean {
  return queryTags.length === 0 || queryTags.some((tag) => resourceTags.includes(tag));
}

function matchesQueryText(resource: ResourceFixture, queryText: string | undefined): boolean {
  if (!queryText) {
    return true;
  }
  const metadata = resource.didDocument?.oanMetadata;
  const description = metadata?.resourceDescription;
  const haystack = [
    resource.resourceId,
    metadata?.resourceType,
    description?.name,
    description?.description,
    ...(description?.capabilityTags ?? []),
  ]
    .filter((value): value is string => typeof value === "string")
    .join(" ")
    .toLowerCase();
  return haystack.includes(queryText.toLowerCase());
}

function isValidDidOan(value: unknown): value is string {
  return typeof value === "string" && DID_OAN_PATTERN.test(value);
}

function validateResourceDidDocument(document: ResourceFixture["didDocument"]): string | undefined {
  const metadata = document?.oanMetadata;
  if (!document || !isValidDidOan(document.id)) {
    return "DID_ID_INVALID";
  }
  if (!document["@context"]?.includes("https://www.w3.org/ns/did/v1")) {
    return "DID_DOCUMENT_CONTEXT_MISSING";
  }
  if (!document.verificationMethod?.length || !document.authentication?.length || !document.assertionMethod?.length) {
    return "DID_DOCUMENT_VERIFICATION_INCOMPLETE";
  }
  if (!metadata?.subjectType || !metadata.resourceType || metadata.subjectType !== metadata.resourceType) {
    return "RESOURCE_TYPE_MISMATCH";
  }
  if (!resourceTypeMatchesDid(document.id, metadata.resourceType)) {
    return "SUBJECT_CODE_RESOURCE_TYPE_MISMATCH";
  }
  return undefined;
}

function validateResourceSubmissionPackage(input: ResourceFixture): string | undefined {
  if (!input.resourceType || input.resourceType !== input.didDocument?.oanMetadata?.resourceType) {
    return "RESOURCE_TYPE_MISMATCH";
  }
  if (!input.packageVersion?.trim()) {
    return "PACKAGE_VERSION_MISSING";
  }
  if (!input.hashAlgorithm?.trim()) {
    return "HASH_ALGORITHM_MISSING";
  }
  if (!isHashReference(input.didDocumentHash, input.hashAlgorithm)
    || !isHashReference(input.metadataHash, input.hashAlgorithm)
    || !isHashReference(input.packageHash, input.hashAlgorithm)) {
    return "HASH_REFERENCE_INVALID";
  }
  if (input.didDocument?.oanMetadata?.packageInfo?.packageHash
    && input.didDocument.oanMetadata.packageInfo.packageHash !== input.packageHash) {
    return "PACKAGE_HASH_MISMATCH";
  }
  if (input.metadata) {
    if (input.metadata.resourceDid !== input.resourceId
      || input.metadata.resourceType !== input.resourceType
      || input.metadata.subjectType !== input.resourceType
      || input.metadata.packageVersion !== input.packageVersion
      || input.metadata.packageHash !== input.packageHash
      || input.metadata.metadataHash !== input.metadataHash
      || input.metadata.hashAlgorithm !== input.hashAlgorithm) {
      return "RESOURCE_METADATA_BINDING_MISMATCH";
    }
    if (!sameStringSet(input.metadata.authorizedDomains ?? [], input.didDocument?.oanMetadata?.authorizedDomains ?? [])) {
      return "RESOURCE_METADATA_DOMAIN_MISMATCH";
    }
  }
  const challenge = input.subjectControlProof?.challenge;
  if (!challenge || !input.subjectControlProof?.proof) {
    return "SUBJECT_CONTROL_PROOF_INCOMPLETE";
  }
  if (challenge.subjectDid !== input.resourceId) {
    return "SUBJECT_CONTROL_CHALLENGE_MISMATCH";
  }
  if (challenge.didDocumentHash !== input.didDocumentHash) {
    return "SUBJECT_CONTROL_CHALLENGE_MISMATCH";
  }
  if (challenge.purpose !== "resource-registration") {
    return "SUBJECT_CONTROL_CHALLENGE_MISMATCH";
  }
  const controllerDid = input.didDocument?.oanMetadata?.controllerDid;
  if (controllerDid && controllerDid !== input.resourceId) {
    const controllerProof = input.controllerAuthorizationProof;
    const controllerChallenge = controllerProof?.challenge;
    if (!controllerChallenge || !controllerProof?.controllerDidDocument || !controllerProof?.proof) {
      return "CONTROLLER_AUTHORIZATION_PROOF_REQUIRED";
    }
    if (controllerChallenge.resourceDid !== input.resourceId
      || controllerChallenge.controllerDid !== controllerDid
      || controllerChallenge.didDocumentHash !== input.didDocumentHash
      || controllerChallenge.metadataHash !== input.metadataHash
      || controllerChallenge.registrarDid !== input.registrar?.nodeId
      || controllerChallenge.purpose !== "resource-registration-controller-authorization"
      || controllerProof.controllerDidDocument.id !== controllerDid) {
      return "CONTROLLER_AUTHORIZATION_CHALLENGE_MISMATCH";
    }
    const method = controllerProof.controllerDidDocument.verificationMethod
      ?.find((item) => item.id === controllerChallenge.verificationMethod);
    if (!method || method.controller !== controllerDid) {
      return "CONTROLLER_AUTHORIZATION_KEY_MISMATCH";
    }
  }
  return undefined;
}

function validateResourceCredentialBinding(input: ResourceFixture): string | undefined {
  const subject = input.credential?.credentialSubject;
  if (!subject) {
    return "CREDENTIAL_SUBJECT_MISMATCH";
  }
  if (subject.resourceDid !== undefined && subject.resourceDid !== input.resourceId) {
    return "CREDENTIAL_SUBJECT_MISMATCH";
  }
  if (subject.resourceType !== undefined && subject.resourceType !== input.resourceType) {
    return "CREDENTIAL_RESOURCE_TYPE_MISMATCH";
  }
  if (subject.didDocumentHash !== undefined && subject.didDocumentHash !== input.didDocumentHash) {
    return "CREDENTIAL_HASH_BINDING_MISMATCH";
  }
  if (subject.metadataHash !== undefined && subject.metadataHash !== input.metadataHash) {
    return "CREDENTIAL_HASH_BINDING_MISMATCH";
  }
  if (subject.packageHash !== undefined && subject.packageHash !== input.packageHash) {
    return "CREDENTIAL_HASH_BINDING_MISMATCH";
  }
  if (subject.packageVersion !== undefined && subject.packageVersion !== input.packageVersion) {
    return "CREDENTIAL_PACKAGE_VERSION_MISMATCH";
  }
  if (subject.hashAlgorithm !== undefined && subject.hashAlgorithm !== input.hashAlgorithm) {
    return "CREDENTIAL_HASH_ALGORITHM_MISMATCH";
  }
  const lifecycleState = input.metadata?.lifecycleState ?? input.didDocument?.oanMetadata?.lifecycleState ?? "active";
  if (subject.lifecycleState !== undefined && subject.lifecycleState !== lifecycleState) {
    return "CREDENTIAL_LIFECYCLE_MISMATCH";
  }
  return undefined;
}

function validateCurrentResourceCredential(input: ResourceFixture): string | undefined {
  const credential = input.credential;
  const proof = credential?.proof;
  if (!credential
    || !sameStringArray(credential["@context"] ?? [], CREDENTIAL_CONTEXT)
    || !credential.id?.trim()
    || !credential.type?.includes("VerifiableCredential")
    || !credential.type.includes("OANResourceRegistrationCredential")
    || !credential.validFrom
    || Number.isNaN(Date.parse(credential.validFrom))) {
    return "CREDENTIAL_PROFILE_INVALID";
  }
  if (credential.credentialSchema?.type !== "JsonSchema"
    || credential.credentialSchema.id !== RESOURCE_REGISTRATION_SCHEMA) {
    return "CREDENTIAL_SCHEMA_INVALID";
  }
  if (credential.credentialStatus?.type !== "OANCredentialStatus"
    || credential.credentialStatus.credentialId !== credential.id
    || credential.credentialStatus.subjectDid !== credential.credentialSubject?.id
    || credential.credentialStatus.issuerDid !== credential.issuer
    || !credential.credentialStatus.id?.trim()) {
    return "CREDENTIAL_STATUS_INVALID";
  }
  if (!proof
    || !sameStringArray(proof["@context"] ?? [], CREDENTIAL_CONTEXT)
    || proof.type !== "DataIntegrityProof"
    || proof.cryptosuite !== "eddsa-jcs-2022"
    || !proof.created
    || Number.isNaN(Date.parse(proof.created))
    || proof.proofPurpose !== "assertionMethod"
    || !proof.verificationMethod?.endsWith("#key-multikey")
    || !proof.proofValue?.trim()) {
    return "CREDENTIAL_PROOF_PROFILE_INVALID";
  }
  return undefined;
}

function sameStringArray(actual: readonly string[], expected: readonly string[]): boolean {
  return actual.length === expected.length && actual.every((value, index) => value === expected[index]);
}

function isHashReference(value: string | undefined, algorithm: string): boolean {
  if (!value?.trim()) {
    return false;
  }
  return !value.includes(":") || value.startsWith(`${algorithm}:`);
}

function validateNodeDidDocument(input: NodeIdentityFixture): string | undefined {
  const document = input.didDocument;
  const metadata = document?.oanMetadata;
  if (!document || !isValidDidOan(document.id)) {
    return "DID_ID_INVALID";
  }
  if (!document["@context"]?.includes("https://www.w3.org/ns/did/v1")) {
    return "DID_DOCUMENT_CONTEXT_MISSING";
  }
  if (!document.verificationMethod?.length || !document.authentication?.length || !document.assertionMethod?.length) {
    return "DID_DOCUMENT_VERIFICATION_INCOMPLETE";
  }
  if (metadata?.subjectType !== "infrastructure_node" || metadata.resourceType !== "infrastructure_node") {
    return "NODE_METADATA_TYPE_MISMATCH";
  }
  if (metadata.protocolVersion && metadata.protocolVersion !== OAN_RESOURCE_PROTOCOL_VERSION) {
    return "NODE_IDENTITY_MISMATCH";
  }
  if (!resourceTypeMatchesDid(document.id, "infrastructure_node")) {
    return "SUBJECT_CODE_RESOURCE_TYPE_MISMATCH";
  }
  if (input.config?.role === "registrar" && !document.id.includes(":INRG:")) {
    return "NODE_IDENTITY_MISMATCH";
  }
  if (input.config?.role === "discovery" && !document.id.includes(":INDS:")) {
    return "NODE_IDENTITY_MISMATCH";
  }
  return undefined;
}

function resourceTypeMatchesDid(did: string, resourceType: string): boolean {
  const semanticCode = did.split(":")[2] ?? "";
  return RESOURCE_TYPE_BY_SUBJECT_CODE[semanticCode.slice(0, 2)] === resourceType;
}

function isValidProtocolBinding(binding: unknown): boolean {
  if (!binding || typeof binding !== "object") {
    return false;
  }
  const candidate = binding as { id?: unknown; protocol?: unknown };
  return typeof candidate.id === "string" && candidate.id.length > 0
    && typeof candidate.protocol === "string" && candidate.protocol.length > 0;
}

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
    }
    seen.add(value);
  }
  return [...duplicates].sort();
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>).sort(([left], [right]) => left.localeCompare(right));
  return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`).join(",")}}`;
}
