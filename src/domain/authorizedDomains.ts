// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { flattenDomains, loadBundledTaxonomy, parentDomains } from "./taxonomy.js";

export const MAX_CONCRETE_AUTHORIZED_DOMAINS = 116;

export type DomainValidationResult =
  | { ok: true; normalized: string[] }
  | { ok: false; errors: string[] };

export class AuthorizedDomainSet {
  private readonly validDomains: Set<string>;
  private readonly parents: Set<string>;

  constructor(domains = flattenDomains(loadBundledTaxonomy()), parents = parentDomains(loadBundledTaxonomy())) {
    this.validDomains = new Set(domains);
    this.parents = new Set(parents);
  }

  validate(input: string[], options: { allowEmpty?: boolean } = {}): DomainValidationResult {
    const errors: string[] = [];

    if (input.length === 0) {
      if (options.allowEmpty) {
        return { ok: true, normalized: [] };
      }
      return { ok: false, errors: ["authorizedDomains must not be empty for resources or active node authorization."] };
    }

    if (input.includes("*")) {
      if (input.length === 1) {
        return { ok: true, normalized: ["*"] };
      }
      return { ok: false, errors: ['"*" must be the only authorizedDomains value when used.'] };
    }

    const seen = new Set<string>();
    for (const domain of input) {
      if (domain !== domain.toLowerCase()) {
        errors.push(`authorized domain must be lowercase: ${domain}`);
      }
      if (domain.trim() !== domain || domain.length === 0) {
        errors.push(`authorized domain must not contain leading/trailing whitespace: ${JSON.stringify(domain)}`);
      }
      if (seen.has(domain)) {
        errors.push(`duplicate authorized domain: ${domain}`);
      }
      seen.add(domain);
      if (!this.validDomains.has(domain)) {
        errors.push(`unknown authorized domain: ${domain}`);
      }
    }

    if (seen.size > MAX_CONCRETE_AUTHORIZED_DOMAINS) {
      errors.push(`authorizedDomains must contain at most ${MAX_CONCRETE_AUTHORIZED_DOMAINS} concrete values.`);
    }

    if (errors.length > 0) {
      return { ok: false, errors };
    }

    return { ok: true, normalized: [...seen].sort() };
  }

  covers(holderDomains: string[], resourceDomains: string[]): boolean {
    if (resourceDomains.length === 0) {
      return false;
    }
    if (holderDomains.includes("*")) {
      return true;
    }
    if (holderDomains.length === 0) {
      return false;
    }
    return resourceDomains.every((domain) => this.isCovered(holderDomains, domain));
  }

  isCovered(holderDomains: string[], domain: string): boolean {
    if (holderDomains.includes("*")) {
      return true;
    }
    if (holderDomains.includes(domain)) {
      return true;
    }
    const parent = domain.split(".")[0];
    return this.parents.has(parent) && holderDomains.includes(parent);
  }

  allDomains(): string[] {
    return [...this.validDomains].sort();
  }
}

