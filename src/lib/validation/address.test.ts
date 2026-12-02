import { describe, expect, it } from "vitest";
import { addressFixture, attached } from "@/test/fixtures";
import { addressSchema, emptyAddress } from "./address";
import { errorsOf } from "./schema-test-utils";

describe("addressSchema", () => {
  it("accepts a Brazilian address with proof", () => {
    expect(errorsOf(addressSchema("BR"), addressFixture())).toEqual({});
  });

  it("requires every field and the proof file", () => {
    expect(errorsOf(addressSchema("BR"), emptyAddress)).toEqual({
      street: "errors.required",
      city: "errors.required",
      state: "errors.required",
      postalCode: "errors.required",
      proofOfAddress: "errors.file.required",
    });
  });

  it("requires a UF and a CEP for Brazil", () => {
    const errors = errorsOf(addressSchema("BR"), { ...addressFixture(), state: "California", postalCode: "0131" });
    expect(errors).toMatchObject({ state: "errors.state.invalid", postalCode: "errors.postalCode.cep" });
  });

  it("accepts free-text state and international postal codes elsewhere", () => {
    const value = { ...addressFixture(), state: "California", postalCode: "94105", proofOfAddress: attached("png") };
    expect(errorsOf(addressSchema("US"), value)).toEqual({});
    expect(errorsOf(addressSchema("US"), { ...value, postalCode: "1" })).toMatchObject({ postalCode: "errors.postalCode.invalid" });
  });

  it.each([
    [{ street: "Av" }, "street", "errors.street.length"],
    [{ city: "X" }, "city", "errors.city.length"],
  ])("rejects %o", (patch, field, message) => {
    expect(errorsOf(addressSchema("BR"), { ...addressFixture(), ...patch })[field]).toBe(message);
  });
});
