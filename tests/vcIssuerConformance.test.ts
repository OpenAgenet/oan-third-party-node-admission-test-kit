// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { evaluateVcIssuerConformance, type VcIssuerConformanceInput } from "../src/vcIssuer/conformance.js";

const base = (): VcIssuerConformanceInput => ({
  authorizationCredential: {
    id: "urn:oan:vc:issuer-authorization",
    type: ["VerifiableCredential", "OANVCIssuerAuthorizationCredential"],
    issuer: "did:oan:Abc12:123456789ABCDEFGHJKLMNPQRSTUVWXY",
    "@context": ["https://www.w3.org/ns/credentials/v2", "https://www.openagenet.xyz/ns/credentials"],
    validFrom: "2026-11-28T10:00:00Z",
    proof: { "@context": ["https://www.w3.org/ns/credentials/v2", "https://www.openagenet.xyz/ns/credentials"], type: "DataIntegrityProof", cryptosuite: "eddsa-jcs-2022", created: "2026-11-28T10:00:00Z", verificationMethod: "did:oan:Abc12:123456789ABCDEFGHJKLMNPQRSTUVWXY#key-1", proofPurpose: "assertionMethod", proofValue: "zTest" },
    credentialSchema: {
      id: "https://www.openagenet.xyz/schemas/infrastructure-admission/vc-issuer-authorization-credential",
      type: "JsonSchema",
    },
    credentialStatus: {
      id: "https://root.example/v1/credentials/status",
      type: "OANCredentialStatus",
      credentialId: "urn:oan:vc:issuer-authorization",
      subjectDid: "did:oan:Def34:23456789ABCDEFGHJKLMNPQRSTUVWXYZ",
      issuerDid: "did:oan:Abc12:123456789ABCDEFGHJKLMNPQRSTUVWXY",
    },
    credentialSubject: {
      id: "did:oan:Def34:23456789ABCDEFGHJKLMNPQRSTUVWXYZ",
      role: "vc_issuer",
      subjectType: "infrastructure_node",
      resourceType: "vc_issuer_node",
      endpoint: "https://issuer.example/",
      authorizedDomains: [],
      didDocumentHash: `sha256:${"c".repeat(64)}`,
      authorizedCredentialTypes: ["OANAuditResultCredential", "OANQualificationCredential"],
      credentialStatusEndpoint: "https://issuer.example/credentials/status",
      governancePolicyHash: `sha256:${"a".repeat(64)}`,
    },
  },
  grant: {
    role: "vc_issuer",
    subjectDid: "did:oan:Def34:23456789ABCDEFGHJKLMNPQRSTUVWXYZ",
    rootDid: "did:oan:Abc12:123456789ABCDEFGHJKLMNPQRSTUVWXY",
    endpoint: "https://issuer.example/",
    authorizedDomains: [],
    authorizedCredentialTypes: ["OANAuditResultCredential", "OANQualificationCredential"],
    credentialStatusEndpoint: "https://issuer.example/credentials/status",
    allowedOperations: ["vc-issuer.credentials.issue"],
  },
  trustedGovernancePolicyHash: `sha256:${"a".repeat(64)}`,
  verifiedEvidence: {
    authorizationCredentialSignatureValid: true,
    grantSignatureValid: true,
    presentationVerified: true,
    credentialStatusActive: true,
    governanceCurrent: true,
  },
  requestedCredentialTypes: ["OANAuditResultCredential", "OANQualificationCredential"],
  attemptedOperation: "vc-issuer.credentials.issue",
  admissionActive: true,
});

describe("VC Issuer admission conformance", () => {
  it("accepts an exact governance-bound issuer scope", () => {
    expect(evaluateVcIssuerConformance(base())).toMatchObject({ conformant: true, reasonCodes: [] });
    const subset = base();
    subset.requestedCredentialTypes = ["OANQualificationCredential"];
    expect(evaluateVcIssuerConformance(subset)).toMatchObject({ conformant: true, reasonCodes: [] });
  });

  it("accepts structurally valid ML-DSA-44 evidence only with independent verification", () => {
    const input = base();
    input.authorizationCredential.proof = {
      "@context": ["https://www.w3.org/ns/credentials/v2", "https://www.openagenet.xyz/ns/credentials"],
      type: "DataIntegrityProof",
      cryptosuite: "mldsa44-jcs-2024",
      created: "2026-11-28T10:00:00Z",
      verificationMethod: "did:oan:Abc12:123456789ABCDEFGHJKLMNPQRSTUVWXY#key-mldsa44",
      proofPurpose: "assertionMethod",
      proofValue: `u${"A".repeat(3227)}`,
    };
    expect(evaluateVcIssuerConformance(input)).toMatchObject({ conformant: true, reasonCodes: [] });
    input.verifiedEvidence.authorizationCredentialSignatureValid = false;
    expect(evaluateVcIssuerConformance(input).reasonCodes).toContain("vc_issuer_credential_proof_invalid");
    (input.authorizationCredential.proof as { proofValue: string }).proofValue = `u${"A".repeat(3226)}`;
    expect(evaluateVcIssuerConformance(input).reasonCodes).toContain("vc_issuer_credential_format_invalid");
  });

  it("rejects historical credential fields before trusting external evidence", () => {
    const historical = base();
    delete historical.authorizationCredential.validFrom;
    historical.authorizationCredential.issuanceDate = "2026-11-28T10:00:00Z";
    historical.authorizationCredential.proof = {
      type: "Ed25519Signature2020", proofValue: "zTest",
    };
    expect(evaluateVcIssuerConformance(historical).reasonCodes)
      .toContain("vc_issuer_credential_format_invalid");
    const missingProofContext = base();
    delete (missingProofContext.authorizationCredential.proof as { "@context"?: unknown })["@context"];
    expect(evaluateVcIssuerConformance(missingProofContext).reasonCodes)
      .toContain("vc_issuer_credential_format_invalid");
  });

  it("rejects self-reported expansion and missing status endpoints", () => {
    const expanded = base();
    expanded.requestedCredentialTypes.push("OANResourceRegistrationCredential");
    expect(evaluateVcIssuerConformance(expanded).reasonCodes).toContain("vc_issuer_scope_escalation");
    const missing = base();
    delete (missing.grant as { credentialStatusEndpoint?: string }).credentialStatusEndpoint;
    expect(evaluateVcIssuerConformance(missing).reasonCodes).toContain("vc_issuer_status_endpoint_invalid");
    const duplicate = base();
    duplicate.grant.authorizedCredentialTypes = ["OANAuditResultCredential", "OANAuditResultCredential"];
    expect(evaluateVcIssuerConformance(duplicate).reasonCodes).toContain("vc_issuer_scope_invalid");
    const unsorted = base();
    unsorted.grant.authorizedCredentialTypes = ["OANQualificationCredential", "OANAuditResultCredential"];
    expect(evaluateVcIssuerConformance(unsorted).reasonCodes).toContain("vc_issuer_scope_invalid");
    const noncanonical = base();
    noncanonical.grant.credentialStatusEndpoint = "https://ISSUER.example/credentials/status";
    expect(evaluateVcIssuerConformance(noncanonical).reasonCodes).toContain("vc_issuer_status_endpoint_invalid");
  });

  it("rejects role-confused grants and non-issuer operations", () => {
    const confused = base();
    confused.grant.allowedOperations = ["root.resources.verify-and-publish"];
    confused.attemptedOperation = "root.resources.verify-and-publish";
    expect(evaluateVcIssuerConformance(confused).reasonCodes).toEqual(expect.arrayContaining([
      "vc_issuer_grant_role_confusion", "vc_issuer_operation_forbidden",
    ]));
    const registrarGrant = base();
    registrarGrant.grant.role = "registrar";
    expect(evaluateVcIssuerConformance(registrarGrant).reasonCodes).toContain("vc_issuer_role_invalid");
    const wrongCredentialRole = base();
    (wrongCredentialRole.authorizationCredential.credentialSubject as { role: string }).role = "discovery";
    expect(evaluateVcIssuerConformance(wrongCredentialRole).reasonCodes).toContain("vc_issuer_role_invalid");
    const crossSubject = base();
    crossSubject.grant.subjectDid = "did:oan:Ghi56:3456789ABCDEFGHJKLMNPQRSTUVWXYZ1";
    expect(evaluateVcIssuerConformance(crossSubject).reasonCodes)
      .toContain("vc_issuer_grant_binding_invalid");
  });

  it("stops new signing when offline while evaluating an active historical VC independently", () => {
    const offline = base();
    offline.admissionActive = false;
    offline.historicalCredential = {
      issuedBeforeAdmissionLoss: true, status: "active", signatureValid: true,
    };
    expect(evaluateVcIssuerConformance(offline)).toMatchObject({
      conformant: false,
      reasonCodes: ["vc_issuer_admission_inactive"],
      historicalCredentialValid: true,
    });
  });

  it("rejects a missing governance binding and an invalid historical credential independently", () => {
    const input = base();
    delete (input.authorizationCredential.credentialSubject as { governancePolicyHash?: string })
      .governancePolicyHash;
    input.historicalCredential = {
      issuedBeforeAdmissionLoss: true, status: "revoked", signatureValid: true,
    };
    expect(evaluateVcIssuerConformance(input)).toMatchObject({
      conformant: false,
      reasonCodes: ["vc_issuer_governance_binding_invalid"],
      historicalCredentialValid: false,
    });
    const wrongStatusBinding = base();
    (wrongStatusBinding.authorizationCredential.credentialStatus as { subjectDid: string }).subjectDid =
      "did:oan:Ghi56:3456789ABCDEFGHJKLMNPQRSTUVWXYZ1";
    expect(evaluateVcIssuerConformance(wrongStatusBinding).reasonCodes)
      .toContain("vc_issuer_credential_status_invalid");
    const wrongSchema = base();
    (wrongSchema.authorizationCredential.credentialSchema as { type: string }).type = "OtherSchema";
    expect(evaluateVcIssuerConformance(wrongSchema).reasonCodes).toContain("vc_issuer_schema_invalid");
    for (const status of ["suspended", "expired", "unknown"] as const) {
      const historical = base();
      historical.historicalCredential = {
        issuedBeforeAdmissionLoss: true, status, signatureValid: true,
      };
      expect(evaluateVcIssuerConformance(historical).historicalCredentialValid).toBe(false);
    }
    const invalidSignature = base();
    invalidSignature.historicalCredential = {
      issuedBeforeAdmissionLoss: true, status: "active", signatureValid: false,
    };
    expect(evaluateVcIssuerConformance(invalidSignature).historicalCredentialValid).toBe(false);
    const wrongGovernanceProjection = base();
    wrongGovernanceProjection.trustedGovernancePolicyHash = `sha256:${"d".repeat(64)}`;
    expect(evaluateVcIssuerConformance(wrongGovernanceProjection).reasonCodes)
      .toContain("vc_issuer_governance_binding_invalid");
  });

  it("requires independently verified credential, grant, presentation, status, and governance evidence", () => {
    const cases = [
      ["authorizationCredentialSignatureValid", "vc_issuer_credential_proof_invalid"],
      ["grantSignatureValid", "vc_issuer_grant_proof_invalid"],
      ["presentationVerified", "vc_issuer_presentation_invalid"],
      ["credentialStatusActive", "vc_issuer_status_invalid"],
      ["governanceCurrent", "vc_issuer_governance_stale"],
    ] as const;
    for (const [field, reason] of cases) {
      const input = base();
      input.verifiedEvidence[field] = false;
      expect(evaluateVcIssuerConformance(input).reasonCodes).toContain(reason);
    }
    const missing = base() as VcIssuerConformanceInput & { verifiedEvidence?: unknown };
    delete missing.verifiedEvidence;
    expect(() => evaluateVcIssuerConformance(missing as VcIssuerConformanceInput)).not.toThrow();
    expect(evaluateVcIssuerConformance(missing as VcIssuerConformanceInput).reasonCodes).toEqual(
      expect.arrayContaining(cases.map(([, reason]) => reason)),
    );
  });

  it("executes the published positive and escalation fixtures", async () => {
    const load = async (name: string): Promise<VcIssuerConformanceInput> => JSON.parse(await readFile(
      new URL(`../fixtures/v1-alpha/vc-issuer/${name}`, import.meta.url), "utf8",
    )) as VcIssuerConformanceInput;
    expect(evaluateVcIssuerConformance(await load("valid-governance-bound.json"))).toMatchObject({
      conformant: true, reasonCodes: [],
    });
    expect(evaluateVcIssuerConformance(await load("reject-scope-escalation.json"))).toMatchObject({
      conformant: false,
      reasonCodes: ["vc_issuer_scope_escalation"],
    });
  });
});
