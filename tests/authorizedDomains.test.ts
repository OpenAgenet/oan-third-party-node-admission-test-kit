// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, expect, it } from "vitest";
import { AuthorizedDomainSet, MAX_CONCRETE_AUTHORIZED_DOMAINS } from "../src/domain/authorizedDomains.js";
import { childDomains, flattenDomains, loadBundledTaxonomy } from "../src/domain/taxonomy.js";

describe("AuthorizedDomainSet", () => {
  const domains = new AuthorizedDomainSet();
  const all = flattenDomains(loadBundledTaxonomy()).sort();

  it("loads the bundled 24-parent and 140-child taxonomy", () => {
    const taxonomy = loadBundledTaxonomy();
    expect(taxonomy.tree).toHaveLength(24);
    expect(childDomains(taxonomy)).toHaveLength(140);
    expect(all).toHaveLength(164);
  });

  it("accepts wildcard only when exclusive", () => {
    expect(domains.validate(["*"]).ok).toBe(true);
    expect(domains.validate(["*", "technology"]).ok).toBe(false);
  });

  it("rejects uppercase, duplicates, and unknown values", () => {
    expect(domains.validate(["Technology"]).ok).toBe(false);
    expect(domains.validate(["technology", "technology"]).ok).toBe(false);
    expect(domains.validate(["not_a_domain"]).ok).toBe(false);
  });

  it("enforces the 116 concrete-domain limit", () => {
    expect(domains.validate(all.slice(0, MAX_CONCRETE_AUTHORIZED_DOMAINS)).ok).toBe(true);
    expect(domains.validate(all.slice(0, MAX_CONCRETE_AUTHORIZED_DOMAINS + 1)).ok).toBe(false);
  });

  it("applies parent-child coverage correctly", () => {
    expect(domains.covers(["technology"], ["technology.software_engineering"])).toBe(true);
    expect(domains.covers(["technology.software_engineering"], ["technology"])).toBe(false);
    expect(domains.covers([], ["technology"])).toBe(false);
  });
});

