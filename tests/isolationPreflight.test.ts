import { describe, expect, it } from "vitest";
import { runIsolationPreflight } from "../src/isolation/preflight.js";
import { nodeAdmissionConfigSchema } from "../src/config/schema.js";

const base = {
  protocolVersion: "oan-resource-2026-profile-v2",
  node: {
    id: "phase5-registrar",
    did: "did:oan:K7mQ9:7YpQm9Kx2VnRb6Ts3WfHa4Cd5Ej8LgNz",
    role: "registrar" as const,
    baseUrl: "https://registrar.phase5.openagenet.example",
    endpoints: {
      health: "https://registrar.phase5.openagenet.example/health",
      registrar: "https://registrar.phase5.openagenet.example/api/registrar",
      rootBulletin: "https://bulletin.phase5.openagenet.example",
      trustIndexer: "https://indexer.phase5.openagenet.example",
    },
    expectedAuthorizedDomains: ["*"],
    expectedLifecycleState: "active" as const,
  },
  isolation: {
    enabled: true,
    environmentId: "phase5-2026-09",
    credentialsSource: "fixture" as const,
    resources: {
      database: "fixture://phase5/database",
      objectStorage: "fixture://phase5/object-storage",
      messageQueue: "fixture://phase5/message-queue",
      rpc: "https://rpc.phase5.openagenet.example",
      bulletin: "fixture://phase5/bulletin",
      upgradeManager: "fixture://phase5/upgrade-manager",
      publisherKey: "fixture://phase5/publisher-key",
      vcIssuerKey: "fixture://phase5/vc-issuer-key",
    },
  },
};

describe("phase-five isolation preflight", () => {
  it("accepts an explicitly isolated profile-v2 configuration", () => {
    const report = runIsolationPreflight(nodeAdmissionConfigSchema.parse(base));
    expect(report.outcome).toBe("pass");
    expect(report.checks.every((check) => check.passed)).toBe(true);
  });

  it("rejects production endpoints and credentials", () => {
    const config = nodeAdmissionConfigSchema.parse({
      ...base,
      isolation: {
        ...base.isolation,
        credentialsSource: "production",
        resources: { ...base.isolation.resources, rpc: "https://mainnet.sui.io" },
      },
    });
    const report = runIsolationPreflight(config);
    expect(report.outcome).toBe("fail");
    expect(report.checks.find((check) => check.id === "credentials-source")?.passed).toBe(false);
    expect(report.checks.find((check) => check.id === "endpoints-isolated")?.passed).toBe(false);
  });

  it("rejects disabled isolation and missing independent resources", () => {
    const config = nodeAdmissionConfigSchema.parse({
      ...base,
      isolation: { enabled: false, environmentId: "phase5-2026-09" },
    });
    const report = runIsolationPreflight(config);
    expect(report.outcome).toBe("fail");
    expect(report.checks.find((check) => check.id === "isolation-enabled")?.passed).toBe(false);
    expect(report.checks.find((check) => check.id === "independent-resources")?.passed).toBe(false);
  });

  it("rejects a legacy or malformed node DID", () => {
    const config = nodeAdmissionConfigSchema.parse({
      ...base,
      node: { ...base.node, did: "did:oan:legacy:semantic-code" },
    });
    const report = runIsolationPreflight(config);
    expect(report.outcome).toBe("fail");
    expect(report.checks.find((check) => check.id === "profile-v2")?.passed).toBe(false);
  });

  it("rejects duplicate resource references and production-like host labels", () => {
    const config = nodeAdmissionConfigSchema.parse({
      ...base,
      node: { ...base.node, baseUrl: "https://registrar.prod.openagenet.example" },
      isolation: {
        ...base.isolation,
        resources: { ...base.isolation.resources, objectStorage: base.isolation.resources.database },
      },
    });
    const report = runIsolationPreflight(config);
    expect(report.outcome).toBe("fail");
    expect(report.checks.find((check) => check.id === "endpoints-isolated")?.passed).toBe(false);
    expect(report.checks.find((check) => check.id === "independent-resources")?.passed).toBe(false);
  });

  it("cannot bypass mandatory production markers by overriding configured blacklists", () => {
    const config = nodeAdmissionConfigSchema.parse({
      ...base,
      isolation: {
        ...base.isolation,
        environmentId: "production",
        forbiddenHosts: [],
        forbiddenPathTokens: [],
      },
    });
    const report = runIsolationPreflight(config);
    expect(report.checks.find((check) => check.id === "environment-id")?.passed).toBe(false);
  });
});
