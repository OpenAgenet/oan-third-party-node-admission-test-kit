// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createPrivateKey, createPublicKey, generateKeyPairSync, sign } from "node:crypto";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { stableJson } from "../src/utils/stableJson.js";

const fixturesRoot = resolve("fixtures/v1-alpha");
const cryptoDir = resolve(fixturesRoot, "crypto");
const provenanceDir = resolve(fixturesRoot, "provenance");
const secretFile = process.env.OAN_FIXTURE_SECRET_FILE;

mkdirSync(cryptoDir, { recursive: true });
mkdirSync(provenanceDir, { recursive: true });

const privateKey = loadPrivateKeyFromSecretFile(secretFile) ?? generateKeyPairSync("ed25519").privateKey;
const publicKeyJwk = createPublicKey(privateKey).export({ format: "jwk" });
const source = secretFile ? "local-secret-file" : "fixture-keypair-generated";

const payload = {
  type: "OANResourceRegistrationCredentialSample",
  issuer: "did:oan:INRG:11111111111111111111111111111111",
  credentialSubject: {
    id: "did:oan:SKAA:22222222222222222222222222222222",
    resourceType: "skill",
    didDocumentHash: "sha256:2fc12d4f9b7b3b956a6f6d2a730d302ad321482d4fd1f3fd63bb926de74600f0",
    metadataHash: "sha256:55ad9578a9c8f5af5d3df0c64fe6621f6f53af4bf5613082422bb602c12d3028",
    packageHash: "sha256:b152f7dd7ed2477b346d1126ec9adc1cf55d1b85f5d468ad446391f9c87a3d35",
    authorizedDomains: ["technology.software_engineering"],
    lifecycleState: "active",
  },
  issuanceDate: "2026-07-24T00:00:00.000Z",
};
const signature = sign(null, Buffer.from(stableJson(payload)), privateKey).toString("base64url");

const validSample = {
  payload,
  publicKeyJwk,
  signature,
  signatureEncoding: "base64url",
  algorithm: "Ed25519",
  expectedResult: {
    valid: true,
    reasonCode: "CRYPTO_SIGNATURE_VALID",
  },
  provenanceRef: "provenance/derived-fixture-source.json",
};

const invalidSample = {
  ...validSample,
  payload: {
    ...payload,
    credentialSubject: {
      ...payload.credentialSubject,
      packageHash: "sha256:ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    },
  },
  expectedResult: {
    valid: false,
    reasonCode: "CRYPTO_SIGNATURE_INVALID",
  },
  expectedReasonCode: "CRYPTO_SIGNATURE_INVALID",
};

const provenance = {
  fixturePackage: "oan-admission-fixtures-v1-alpha",
  generatedAt: new Date().toISOString(),
  generator: "scripts/generate-derived-fixtures.ts",
  sourceCommit: getSourceCommit(),
  source,
  secretFileUsed: Boolean(secretFile),
  secretFilePathStored: false,
  privateKeyStored: false,
  publicArtifactsOnly: true,
  redactionPolicy: [
    "Do not write private keys, governance private keys, server credentials, API tokens, or database URLs to fixtures.",
    "Only payloads, public keys, signatures, expected results, and public chain-query snapshots may be committed.",
    "Run the built-in secret scanner before accepting generated outputs.",
  ],
  generatedFiles: [
    "crypto/resource-registration-signature.valid.json",
    "crypto/resource-registration-signature.invalid-tampered-payload.json",
  ],
};

writeJson(resolve(cryptoDir, "resource-registration-signature.valid.json"), validSample);
writeJson(resolve(cryptoDir, "resource-registration-signature.invalid-tampered-payload.json"), invalidSample);
writeJson(resolve(provenanceDir, "derived-fixture-source.json"), provenance);

scanGeneratedFixtures([
  resolve(cryptoDir, "resource-registration-signature.valid.json"),
  resolve(cryptoDir, "resource-registration-signature.invalid-tampered-payload.json"),
  resolve(provenanceDir, "derived-fixture-source.json"),
]);

console.log(`generated derived fixture samples from ${source}`);

function loadPrivateKeyFromSecretFile(path: string | undefined) {
  if (!path) {
    return undefined;
  }
  const resolved = resolve(path);
  if (!existsSync(resolved)) {
    throw new Error(`OAN_FIXTURE_SECRET_FILE does not exist: ${resolved}`);
  }
  const input = JSON.parse(readFileSync(resolved, "utf8")) as {
    privateKeyPem?: string;
    privateKeyJwk?: JsonWebKey;
  };
  if (input.privateKeyPem) {
    return createPrivateKey(input.privateKeyPem);
  }
  if (input.privateKeyJwk) {
    return createPrivateKey({ key: input.privateKeyJwk, format: "jwk" });
  }
  throw new Error("Secret file must contain privateKeyPem or privateKeyJwk.");
}

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function getSourceCommit(): string {
  return execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
}

function scanGeneratedFixtures(paths: string[]): void {
  const forbidden = [
    /private[-_ ]?key/i,
    /BEGIN (?:OPENSSH|RSA|EC|PRIVATE) PRIVATE KEY/i,
    /password/i,
    /secret/i,
    /token/i,
    /postgres:\/\//i,
    /mysql:\/\//i,
    /mongodb:\/\//i,
  ];
  const allowedProvenanceTerms = new Set([
    "secretFileUsed",
    "secretFilePathStored",
    "privateKeyStored",
  ]);
  for (const path of paths) {
    const text = readFileSync(path, "utf8");
    for (const pattern of forbidden) {
      if (pattern.test(text) && !isAllowedProvenanceFile(path, text, allowedProvenanceTerms)) {
        throw new Error(`Generated fixture may contain secret material: ${path}`);
      }
    }
  }
}

function isAllowedProvenanceFile(path: string, text: string, allowedTerms: Set<string>): boolean {
  if (!path.endsWith("derived-fixture-source.json")) {
    return false;
  }
  return [...allowedTerms].some((term) => text.includes(term)) && !text.includes("BEGIN ");
}
