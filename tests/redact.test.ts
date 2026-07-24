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

  it("redacts sensitive values even when the field name is generic", () => {
    expect(
      redactValue({
        value: "postgres://user:password@127.0.0.1:5432/oan",
        path: "C:\\Users\\fixture\\secrets\\governance.json",
      }),
    ).toEqual({
      value: "[REDACTED]",
      path: "[REDACTED]",
    });
  });
});

