// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const taxonomyNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  children: z.array(z.object({ id: z.string(), label: z.string() })).default([]),
});

const taxonomySchema = z.object({
  version: z.number().int().positive(),
  tree: z.array(taxonomyNodeSchema),
  snapshotHash: z.string().startsWith("sha256:"),
});

export type AuthorizedDomainTaxonomy = z.infer<typeof taxonomySchema>;

const moduleDir = dirname(fileURLToPath(import.meta.url));

export function loadBundledTaxonomy(): AuthorizedDomainTaxonomy {
  const path = firstExistingPath([
    resolve(moduleDir, "../../data/authorized_domain_taxonomy.v1.json"),
    resolve(moduleDir, "../../../data/authorized_domain_taxonomy.v1.json"),
  ]);
  return taxonomySchema.parse(JSON.parse(readFileSync(path, "utf8")));
}

export function flattenDomains(taxonomy: AuthorizedDomainTaxonomy): string[] {
  return taxonomy.tree.flatMap((node) => [
    node.id,
    ...node.children.map((child) => child.id),
  ]);
}

export function parentDomains(taxonomy: AuthorizedDomainTaxonomy): string[] {
  return taxonomy.tree.map((node) => node.id);
}

export function childDomains(taxonomy: AuthorizedDomainTaxonomy): string[] {
  return taxonomy.tree.flatMap((node) => node.children.map((child) => child.id));
}

function firstExistingPath(paths: string[]): string {
  for (const path of paths) {
    try {
      readFileSync(path);
      return path;
    } catch {
      continue;
    }
  }
  return paths[0];
}

