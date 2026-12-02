import { describe, expect, it } from "vitest";
import { selfieFixture } from "@/test/fixtures";
import { errorsOf } from "./schema-test-utils";
import { selfieSchema } from "./selfie";

describe("selfieSchema", () => {
  it("accepts a confirmed selfie", () => {
    expect(errorsOf(selfieSchema, selfieFixture())).toEqual({});
  });

  it("requires the selfie", () => {
    expect(errorsOf(selfieSchema, { selfie: null, source: "camera" })).toEqual({ selfie: "errors.selfie.required" });
  });
});
