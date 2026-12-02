import { describe, expect, it } from "vitest";
import { personalFixture } from "@/test/fixtures";
import { latestAdultBirthDate } from "./age";
import { emptyPersonalInfo, personalInfoSchema } from "./personal-info";
import { errorsOf } from "./schema-test-utils";

function seventeenYearsAgo() {
  const today = new Date();
  return latestAdultBirthDate(new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()));
}

describe("personalInfoSchema", () => {
  it("accepts a valid person", () => {
    expect(errorsOf(personalInfoSchema, personalFixture)).toEqual({});
  });

  it("requires every field", () => {
    expect(errorsOf(personalInfoSchema, { ...emptyPersonalInfo, phoneCountry: "" })).toEqual({
      fullName: "errors.required",
      email: "errors.required",
      phoneCountry: "errors.required",
      phoneNumber: "errors.required",
      birthDate: "errors.required",
      country: "errors.required",
    });
  });

  it.each([
    [{ fullName: "Maria" }, "fullName", "errors.fullName.words"],
    [{ fullName: "Al" }, "fullName", "errors.fullName.length"],
    [{ fullName: `Maria ${"a".repeat(100)}` }, "fullName", "errors.fullName.length"],
    [{ email: "maria@" }, "email", "errors.email.invalid"],
    [{ phoneNumber: "00912345678" }, "phoneNumber", "errors.phone.invalid"],
    [{ birthDate: "2999-01-01" }, "birthDate", "errors.birthDate.invalid"],
    [{ birthDate: seventeenYearsAgo() }, "birthDate", "errors.birthDate.underage"],
  ])("rejects %o", (patch, field, message) => {
    expect(errorsOf(personalInfoSchema, { ...personalFixture, ...patch })[field]).toBe(message);
  });

  it("trims the name and email", () => {
    const parsed = personalInfoSchema.parse({ ...personalFixture, fullName: "  Maria Silva ", email: " maria@example.com " });
    expect(parsed.fullName).toBe("Maria Silva");
    expect(parsed.email).toBe("maria@example.com");
  });
});
