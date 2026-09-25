import type { NodeAdmissionConfig } from "../config/schema.js";

const mandatoryForbiddenHosts = ["openagenet.xyz", "mainnet", "sui.io"];
const mandatoryForbiddenPathTokens = ["production", "mainnet", "publisher-prod", "publisher_prod", "upgrade-manager-prod", "upgrade_manager_prod"];

export type IsolationCheck = {
  id: string;
  passed: boolean;
  message: string;
};

export type IsolationPreflightReport = {
  outcome: "pass" | "fail";
  environmentId?: string;
  checks: IsolationCheck[];
};

export function runIsolationPreflight(config: NodeAdmissionConfig): IsolationPreflightReport {
  const checks: IsolationCheck[] = [];
  const isolation = config.isolation;
  const check = (id: string, passed: boolean, message: string) => checks.push({ id, passed, message });

  check("isolation-enabled", isolation.enabled, "Isolation mode must be explicitly enabled.");
  check(
    "environment-id",
    Boolean(isolation.environmentId)
      && isAllowedReference(isolation.environmentId ?? "", isolation.forbiddenHosts, isolation.forbiddenPathTokens),
    "An independent, non-production environmentId is required."
  );
  check(
    "credentials-source",
    isolation.credentialsSource !== "production",
    "Production credentials are forbidden in phase five."
  );
  check(
    "profile-v2",
    config.protocolVersion.includes("2026")
      && config.protocolVersion.includes("profile-v2")
      && Boolean(config.node.did && /^did:oan:[1-9A-HJ-NP-Za-km-z]{5}:[1-9A-HJ-NP-Za-km-z]{32}$/.test(config.node.did)),
    "The phase-five configuration must identify profile-v2 and provide a valid profile-v2 node DID."
  );

  const endpoints = [
    config.node.baseUrl,
    ...Object.values(config.node.endpoints),
    isolation.resources?.rpc,
    isolation.resources?.bulletin,
    isolation.resources?.upgradeManager,
  ].filter((value): value is string => Boolean(value));
  check(
    "endpoints-isolated",
    Boolean(config.node.baseUrl)
      && endpoints.every((value) => isAllowedReference(value, isolation.forbiddenHosts, isolation.forbiddenPathTokens)),
    "Node, RPC, Bulletin and UpgradeManager endpoints must be explicit and isolated."
  );

  const resources = isolation.resources ? Object.values(isolation.resources) : [];
  check(
    "independent-resources",
    resources.length === 8
      && new Set(resources.map((value) => value.toLowerCase())).size === resources.length
      && resources.every((value) => isAllowedReference(value, isolation.forbiddenHosts, isolation.forbiddenPathTokens)),
    "Database, object storage, queue, RPC, Bulletin, UpgradeManager and key references must be explicit, distinct and isolated."
  );

  return {
    outcome: checks.every((item) => item.passed) ? "pass" : "fail",
    environmentId: isolation.environmentId,
    checks,
  };
}

function isAllowedReference(value: string, forbiddenHosts: string[], forbiddenPathTokens: string[]): boolean {
  const normalized = value.toLowerCase();
  const hosts = [...mandatoryForbiddenHosts, ...forbiddenHosts];
  const pathTokens = [...mandatoryForbiddenPathTokens, ...forbiddenPathTokens];
  return !hosts.some((token) => normalized.includes(token.toLowerCase()))
    && !pathTokens.some((token) => normalized.includes(token.toLowerCase()))
    && !/(^|[./:_-])prod([./:_-]|$)/.test(normalized);
}
