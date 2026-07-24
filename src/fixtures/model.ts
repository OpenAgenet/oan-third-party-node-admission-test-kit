// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

export type FixtureCaseLevel = "mandatory" | "optional" | "extended";

export type FixtureCaseManifest = {
  id: string;
  title: string;
  level: FixtureCaseLevel;
  requirement: string;
  evaluator: string;
  expectedOutcome: "valid" | "invalid";
  input: string;
  expected?: string;
};

export type FixtureManifest = {
  packageId: string;
  version: string;
  description: string;
  taxonomy: {
    file: string;
    snapshotHash: string;
  };
  cases: FixtureCaseManifest[];
};

export type LoadedFixturePackage = {
  rootDir: string;
  manifest: FixtureManifest;
  packageHash: string;
};
