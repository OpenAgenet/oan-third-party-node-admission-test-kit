// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

export type VcIssuerConformanceInput = {
  authorizationCredential: Record<string, unknown>;
  grant: Record<string, unknown>;
  trustedGovernancePolicyHash: string;
  verifiedEvidence: {
    authorizationCredentialSignatureValid: boolean;
    grantSignatureValid: boolean;
    presentationVerified: boolean;
    credentialStatusActive: boolean;
    governanceCurrent: boolean;
  };
  requestedCredentialTypes: string[];
  attemptedOperation: string;
  admissionActive: boolean;
  historicalCredential?: {
    issuedBeforeAdmissionLoss: boolean;
    status: "active" | "suspended" | "revoked" | "expired" | "unknown";
    signatureValid: boolean;
  };
};

export type VcIssuerConformanceResult = {
  conformant: boolean;
  reasonCodes: string[];
  authorizedCredentialTypes: string[];
  credentialStatusEndpoint?: string;
  historicalCredentialValid?: boolean;
};

const issuerOperations = new Set(["vc-issuer.credentials.issue", "vc-issuer.status.sync"]);
const issuerSchema = "https://www.openagenet.xyz/schemas/infrastructure-admission/vc-issuer-authorization-credential";

export function evaluateVcIssuerConformance(input: VcIssuerConformanceInput): VcIssuerConformanceResult {
  const reasons: string[] = [];
  const subject = record(input.authorizationCredential.credentialSubject);
  const grant = record(input.grant);
  const credentialTypes = strings(subject?.authorizedCredentialTypes);
  const grantTypes = strings(grant?.authorizedCredentialTypes);
  const statusEndpoint = text(subject?.credentialStatusEndpoint);
  const governancePolicyHash = text(subject?.governancePolicyHash);
  const grantStatusEndpoint = text(grant?.credentialStatusEndpoint);
  const credentialType = strings(input.authorizationCredential.type);
  const credentialSchema = record(input.authorizationCredential.credentialSchema);
  const credentialStatus = record(input.authorizationCredential.credentialStatus);
  const credentialProof = record(input.authorizationCredential.proof);
  const evidence = record(input.verifiedEvidence);
  const operations = strings(grant?.allowedOperations);
  const subjectDid = text(subject?.id);
  const issuerDid = text(input.authorizationCredential.issuer);

  if (!currentCredentialEnvelope(input.authorizationCredential)) {
    reasons.push("vc_issuer_credential_format_invalid");
  }

  if (!subject || credentialType.join("|") !== "VerifiableCredential|OANVCIssuerAuthorizationCredential"
    || subject.role !== "vc_issuer" || subject.subjectType !== "infrastructure_node"
    || subject.resourceType !== "vc_issuer_node" || !validHttpsEndpoint(text(subject.endpoint))
    || !Array.isArray(subject.authorizedDomains) || subject.authorizedDomains.length !== 0
    || !/^sha256:[0-9a-f]{64}$/.test(text(subject.didDocumentHash) ?? "")
    || typeof input.authorizationCredential.id !== "string"
    || !issuerDid || !subjectDid
    || !credentialProof || grant?.role !== "vc_issuer") reasons.push("vc_issuer_role_invalid");
  if (grant?.subjectDid !== subjectDid || grant?.rootDid !== issuerDid
    || grant?.endpoint !== subject?.endpoint
    || !Array.isArray(grant?.authorizedDomains) || grant.authorizedDomains.length !== 0) {
    reasons.push("vc_issuer_grant_binding_invalid");
  }
  if (!credentialSchema || credentialSchema.id !== issuerSchema
    || credentialSchema.type !== "JsonSchema") reasons.push("vc_issuer_schema_invalid");
  if (!credentialStatus || typeof credentialStatus.id !== "string"
    || credentialStatus.type !== "OANCredentialStatus"
    || credentialStatus.credentialId !== input.authorizationCredential.id
    || credentialStatus.subjectDid !== subject?.id
    || credentialStatus.issuerDid !== input.authorizationCredential.issuer) {
    reasons.push("vc_issuer_credential_status_invalid");
  }
  if (!validScope(credentialTypes) || !validScope(grantTypes) || !same(credentialTypes, grantTypes)) {
    reasons.push("vc_issuer_scope_invalid");
  }
  if (!validScope(input.requestedCredentialTypes)
    || input.requestedCredentialTypes.some(value => !credentialTypes.includes(value))) {
    reasons.push("vc_issuer_scope_escalation");
  }
  if (!governancePolicyHash || !/^sha256:[0-9a-f]{64}$/.test(governancePolicyHash)
    || governancePolicyHash !== input.trustedGovernancePolicyHash) {
    reasons.push("vc_issuer_governance_binding_invalid");
  }
  if (!validHttpsEndpoint(statusEndpoint) || statusEndpoint !== grantStatusEndpoint) {
    reasons.push("vc_issuer_status_endpoint_invalid");
  }
  if (!operations.length || operations.some(operation => !issuerOperations.has(operation))) {
    reasons.push("vc_issuer_grant_role_confusion");
  }
  if (!issuerOperations.has(input.attemptedOperation)) reasons.push("vc_issuer_operation_forbidden");
  if (!input.admissionActive && issuerOperations.has(input.attemptedOperation)) {
    reasons.push("vc_issuer_admission_inactive");
  }
  if (evidence?.authorizationCredentialSignatureValid !== true) {
    reasons.push("vc_issuer_credential_proof_invalid");
  }
  if (evidence?.grantSignatureValid !== true) reasons.push("vc_issuer_grant_proof_invalid");
  if (evidence?.presentationVerified !== true) reasons.push("vc_issuer_presentation_invalid");
  if (evidence?.credentialStatusActive !== true) reasons.push("vc_issuer_status_invalid");
  if (evidence?.governanceCurrent !== true) reasons.push("vc_issuer_governance_stale");
  const historical = input.historicalCredential;
  const historicalCredentialValid = historical
    ? historical.issuedBeforeAdmissionLoss && historical.signatureValid && historical.status === "active"
    : undefined;
  return {
    conformant: reasons.length === 0,
    reasonCodes: reasons,
    authorizedCredentialTypes: credentialTypes,
    ...(statusEndpoint ? { credentialStatusEndpoint: statusEndpoint } : {}),
    ...(historicalCredentialValid === undefined ? {} : { historicalCredentialValid }),
  };
}

function currentCredentialEnvelope(credential: Record<string, unknown>): boolean {
  const contexts = credential["@context"];
  const proof = record(credential.proof);
  const validFrom = text(credential.validFrom);
  const validUntil = credential.validUntil === undefined ? undefined : text(credential.validUntil);
  return Array.isArray(contexts) && contexts.length === 2
    && contexts[0] === "https://www.w3.org/ns/credentials/v2"
    && contexts[1] === "https://www.openagenet.xyz/ns/credentials"
    && !("issuanceDate" in credential) && !("expirationDate" in credential)
    && Boolean(validFrom) && Number.isFinite(Date.parse(validFrom!))
    && (validUntil === undefined || Number.isFinite(Date.parse(validUntil)))
    && Array.isArray(proof?.["@context"])
    && proof["@context"].length === contexts.length
    && proof["@context"].every((entry, index) => entry === contexts[index])
    && proof?.type === "DataIntegrityProof"
    && validCredentialProofEncoding(proof)
    && proof?.proofPurpose === "assertionMethod"
    && typeof proof?.created === "string" && Number.isFinite(Date.parse(proof.created))
    && typeof proof?.verificationMethod === "string";
}

function validCredentialProofEncoding(proof: Record<string, unknown> | undefined): boolean {
  const suite = text(proof?.cryptosuite);
  const value = text(proof?.proofValue);
  if (!suite || !value) return false;
  if (suite === "mldsa44-jcs-2024") {
    return value.length === 3228 && /^u[A-Za-z0-9_-]+$/.test(value);
  }
  return (suite === "eddsa-jcs-2022" || suite === "oan-sm2-sm3-jcs-2026")
    && /^z[1-9A-HJ-NP-Za-km-z]+$/.test(value) && value.length <= 1024;
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined;
}

function strings(value: unknown): string[] {
  return Array.isArray(value) && value.every(item => typeof item === "string") ? [...value] : [];
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value ? value : undefined;
}

function same(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function validScope(values: string[]): boolean {
  return values.length > 0 && values.length <= 64
    && values.every((value, index) => value === value.trim() && value.length <= 256
      && (index === 0 || values[index - 1] < value));
}

function validHttpsEndpoint(value: string | undefined): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password
      && !url.search && !url.hash && url.toString() === value;
  } catch {
    return false;
  }
}
