// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, expect, it } from "vitest";
import { redactValue } from "../src/evidence/redact.js";

describe("redactValue", () => {
  it("redacts common secret fields recursively", () => {
    expect(
      redactValue({
        authorization: "Bearer abc",
        nested: { privateKey: "secret", value: "kept" },
      }),
    ).toEqual({
      authorization: "[REDACTED]",
      nested: { privateKey: "[REDACTED]", value: "kept" },
    });
  });
});

