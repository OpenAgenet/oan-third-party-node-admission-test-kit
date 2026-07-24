// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.1.2-1 positive-fixtures", () => {
  it("passes REQ-2.1.2-01-标准阳性fixtures", async () => {
    await expectRequirementCheckPass("REQ-2.1.2-01-标准阳性fixtures");
  });
});
