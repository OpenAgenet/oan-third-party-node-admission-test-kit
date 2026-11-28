// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

export { nodeAdmissionConfigSchema, type NodeAdmissionConfig } from "./config/schema.js";
export { loadConfig } from "./config/loadConfig.js";
export { resolveEndpoint } from "./config/endpointResolver.js";
export { AuthorizedDomainSet, MAX_CONCRETE_AUTHORIZED_DOMAINS } from "./domain/authorizedDomains.js";
export { loadBundledTaxonomy, flattenDomains } from "./domain/taxonomy.js";
export { selfCheckCases, selectSelfCheckCases } from "./cases/selfCheck.js";
export { runCases } from "./cases/runner.js";
export { loadFixturePackage, readFixtureJson } from "./fixtures/loadFixturePackage.js";
export { fixtureEvaluationCases } from "./fixtures/evaluateFixturePackage.js";
export { generateReport } from "./report/generate.js";
export { renderMarkdownReport } from "./report/markdown.js";
export {
  evaluateVcIssuerConformance,
  type VcIssuerConformanceInput,
  type VcIssuerConformanceResult,
} from "./vcIssuer/conformance.js";

