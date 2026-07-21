// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, expect, it } from "vitest";
import { resolveEndpoint } from "../src/config/endpointResolver.js";
import { nodeAdmissionConfigSchema } from "../src/config/schema.js";

describe("config schema", () => {
  it("parses a minimal self-check profile", () => {
    const config = nodeAdmissionConfigSchema.parse({
      node: {
        id: "node-1",
        role: "registrar",
        expectedAuthorizedDomains: ["*"],
      },
    });
    expect(config.profile).toBe("self-check");
    expect(config.execution.allowNetwork).toBe(false);
  });

  it("resolves explicit endpoints before baseUrl defaults", () => {
    const config = nodeAdmissionConfigSchema.parse({
      node: {
        id: "node-1",
        role: "discovery",
        baseUrl: "https://example.org",
        endpoints: {
          health: "https://health.example.org/live",
        },
      },
    });
    expect(resolveEndpoint(config, "health")).toBe("https://health.example.org/live");
    expect(resolveEndpoint(config, "discovery")).toBe("https://example.org/api/discovery");
  });
});

