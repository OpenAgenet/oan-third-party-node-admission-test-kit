// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { z } from "zod";
import { sha256Json } from "../utils/hash.js";
import type { FixtureManifest, LoadedFixturePackage } from "./model.js";

const fixtureCaseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  level: z.enum(["mandatory", "optional", "extended"]),
  requirement: z.string().min(1),
  evaluator: z.string().min(1),
  expectedOutcome: z.enum(["valid", "invalid"]),
  input: z.string().min(1),
  expected: z.string().min(1).optional(),
});

const fixtureManifestSchema = z.object({
  packageId: z.string().min(1),
  version: z.string().min(1),
  description: z.string().min(1),
  taxonomy: z.object({
    file: z.string().min(1),
    snapshotHash: z.string().startsWith("sha256:"),
  }),
  cases: z.array(fixtureCaseSchema).min(1),
});

export function loadFixturePackage(rootDir: string): LoadedFixturePackage {
  const resolvedRoot = resolve(rootDir);
  const manifest = fixtureManifestSchema.parse(readJson(join(resolvedRoot, "manifest.json"))) as FixtureManifest;
  return {
    rootDir: resolvedRoot,
    manifest,
    packageHash: sha256Json({
      manifest,
      cases: manifest.cases.map((testCase) => ({
        id: testCase.id,
        input: readJson(join(resolvedRoot, testCase.input)),
        expected: testCase.expected ? readJson(join(resolvedRoot, testCase.expected)) : undefined,
      })),
    }),
  };
}

export function readFixtureJson<T = unknown>(fixturePackage: LoadedFixturePackage, relativePath: string): T {
  return readJson(join(fixturePackage.rootDir, relativePath)) as T;
}

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8"));
}
