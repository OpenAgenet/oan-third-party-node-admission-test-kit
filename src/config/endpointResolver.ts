// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import type { NodeAdmissionConfig } from "./schema.js";

export type EndpointName = keyof NodeAdmissionConfig["node"]["endpoints"];

const defaultPaths: Record<EndpointName, string> = {
  health: "/health",
  registrar: "/api/registrar",
  discovery: "/api/discovery",
  rootBulletin: "/api/root/bulletin",
  trustIndexer: "/api/trust-indexer",
};

export function resolveEndpoint(config: NodeAdmissionConfig, name: EndpointName): string | undefined {
  const explicit = config.node.endpoints[name];
  if (explicit) {
    return explicit;
  }
  if (!config.node.baseUrl) {
    return undefined;
  }
  return new URL(defaultPaths[name], ensureTrailingSlash(config.node.baseUrl)).toString();
}

function ensureTrailingSlash(value: string): string {
  return value.endsWith("/") ? value : `${value}/`;
}

