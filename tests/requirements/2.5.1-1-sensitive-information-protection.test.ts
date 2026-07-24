// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.5.1-1 sensitive-information-protection", () => {
  it("passes REQ-2.5.1-01-敏感信息保护", async () => {
    await expectRequirementCheckPass("REQ-2.5.1-01-敏感信息保护");
  });
});
