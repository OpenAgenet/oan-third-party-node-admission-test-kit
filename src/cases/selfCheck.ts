// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { resolveEndpoint } from "../config/endpointResolver.js";
import type { NodeAdmissionConfig } from "../config/schema.js";
import { AuthorizedDomainSet, MAX_CONCRETE_AUTHORIZED_DOMAINS } from "../domain/authorizedDomains.js";
import { childDomains, flattenDomains, loadBundledTaxonomy } from "../domain/taxonomy.js";
import { getWithEvidence } from "../http/client.js";
import type { TestCase } from "./model.js";
import { fail, pass } from "./model.js";

const domains = new AuthorizedDomainSet();
const taxonomy = loadBundledTaxonomy();
const allDomains = flattenDomains(taxonomy).sort();
const children = childDomains(taxonomy).sort();

export const selfCheckCases: TestCase[] = [
  {
    id: "config.node-identity",
    title: "Node identity is present",
    run: ({ config }) => pass("config.node-identity", "Node identity is present", `${config.node.role}:${config.node.id}`),
  },
  {
    id: "domain.taxonomy-loaded",
    title: "Bundled authorized-domain taxonomy is loaded",
    run: () =>
      allDomains.length === 164 && children.length === 140
        ? pass("domain.taxonomy-loaded", "Bundled authorized-domain taxonomy is loaded", "Loaded 24 parent domains and 140 child domains.", {
            version: taxonomy.version,
            snapshotHash: taxonomy.snapshotHash,
          })
        : fail("domain.taxonomy-loaded", "Bundled authorized-domain taxonomy is loaded", `Expected 24 parent domains and 140 child domains, got ${allDomains.length} total domains and ${children.length} child domains.`),
  },
  {
    id: "domain.expected-node-domains-valid",
    title: "Expected node authorizedDomains are valid",
    run: ({ config }) => {
      const result = domains.validate(config.node.expectedAuthorizedDomains, { allowEmpty: true });
      return result.ok
        ? pass("domain.expected-node-domains-valid", "Expected node authorizedDomains are valid", "The configured node authorization domain list is syntactically valid.", {
            normalized: result.normalized,
          })
        : fail("domain.expected-node-domains-valid", "Expected node authorizedDomains are valid", result.errors.join("; "));
    },
  },
  {
    id: "domain.wildcard-exclusive",
    title: "Wildcard authorizedDomains value is exclusive",
    run: () => {
      const result = domains.validate(["*", "technology"]);
      return result.ok
        ? fail("domain.wildcard-exclusive", "Wildcard authorizedDomains value is exclusive", "Mixed wildcard was incorrectly accepted.")
        : pass("domain.wildcard-exclusive", "Wildcard authorizedDomains value is exclusive", "Mixed wildcard is rejected.");
    },
  },
  {
    id: "domain.parent-covers-child",
    title: "Parent authorized domain covers child resource domain",
    run: () =>
      domains.covers(["technology"], ["technology.software_engineering"])
        ? pass("domain.parent-covers-child", "Parent authorized domain covers child resource domain", "Parent coverage works.")
        : fail("domain.parent-covers-child", "Parent authorized domain covers child resource domain", "Parent coverage failed."),
  },
  {
    id: "domain.child-does-not-cover-parent",
    title: "Child authorized domain does not cover parent resource domain",
    run: () =>
      domains.covers(["technology.software_engineering"], ["technology"])
        ? fail("domain.child-does-not-cover-parent", "Child authorized domain does not cover parent resource domain", "Child coverage was too broad.")
        : pass("domain.child-does-not-cover-parent", "Child authorized domain does not cover parent resource domain", "Child coverage is correctly narrow."),
  },
  {
    id: "domain.max-116-accepted",
    title: "Concrete authorizedDomains limit accepts 116 values",
    run: () => {
      const result = domains.validate(allDomains.slice(0, MAX_CONCRETE_AUTHORIZED_DOMAINS));
      return result.ok
        ? pass("domain.max-116-accepted", "Concrete authorizedDomains limit accepts 116 values", "116 concrete domains are accepted.")
        : fail("domain.max-116-accepted", "Concrete authorizedDomains limit accepts 116 values", result.errors.join("; "));
    },
  },
  {
    id: "domain.max-117-rejected",
    title: "Concrete authorizedDomains limit rejects 117 values",
    run: () => {
      const result = domains.validate(allDomains.slice(0, MAX_CONCRETE_AUTHORIZED_DOMAINS + 1));
      return result.ok
        ? fail("domain.max-117-rejected", "Concrete authorizedDomains limit rejects 117 values", "117 concrete domains were incorrectly accepted.")
        : pass("domain.max-117-rejected", "Concrete authorizedDomains limit rejects 117 values", "117 concrete domains are rejected.");
    },
  },
  {
    id: "endpoint.health",
    title: "Health endpoint is reachable when network checks are enabled",
    run: async ({ config }) => {
      const url = resolveEndpoint(config, "health");
      if (!config.execution.allowNetwork || !url) {
        return fail("endpoint.health", "Health endpoint is reachable when network checks are enabled", "Network check disabled or no health endpoint configured.", {
          reasonCode: "PRECONDITION_FAILED",
          allowNetwork: config.execution.allowNetwork,
          hasHealthEndpoint: Boolean(url),
        });
      }
      const evidence = await getWithEvidence(url, config.execution.timeoutMs);
      return evidence.ok
        ? pass("endpoint.health", "Health endpoint is reachable when network checks are enabled", `GET ${url} returned ${evidence.status}.`, evidence)
        : fail("endpoint.health", "Health endpoint is reachable when network checks are enabled", `GET ${url} failed.`, evidence);
    },
  },
];

export function selectSelfCheckCases(config: NodeAdmissionConfig): TestCase[] {
  return selfCheckCases.filter((testCase) => {
    if (testCase.id !== "endpoint.health") {
      return true;
    }
    return config.execution.allowNetwork && Boolean(resolveEndpoint(config, "health"));
  });
}

