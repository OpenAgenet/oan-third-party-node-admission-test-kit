// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.1.1-5 base-url-endpoint-resolution", () => {
  it("passes REQ-2.1.1-05-baseUrl与显式端点解析", async () => {
    await expectRequirementCheckPass("REQ-2.1.1-05-baseUrl与显式端点解析");
  });
});
