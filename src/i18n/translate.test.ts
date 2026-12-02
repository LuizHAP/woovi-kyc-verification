import { describe, expect, it } from "vitest";
import { lookup, translate } from "./translate";
import type { Dictionary } from "./types";

const dictionary = { greeting: { hello: "Hello {name}, you have {count} messages" }, empty: null } as unknown as Dictionary;

describe("lookup", () => {
  it("finds a nested string", () => {
    expect(lookup(dictionary, "greeting.hello")).toBe("Hello {name}, you have {count} messages");
  });

  it.each(["greeting", "greeting.hello.extra", "greeting.hello.0", "missing.key", "empty.key"])("returns undefined for %s", (key) => {
    expect(lookup(dictionary, key)).toBeUndefined();
  });
});

describe("translate", () => {
  it("falls back to the key when it is not a string in the dictionary", () => {
    expect(translate(dictionary, "greeting")).toBe("greeting");
  });

  it("returns the template untouched without params", () => {
    expect(translate(dictionary, "greeting.hello")).toBe("Hello {name}, you have {count} messages");
  });

  it("keeps placeholders that have no matching param", () => {
    expect(translate(dictionary, "greeting.hello", { count: 3 })).toBe("Hello {name}, you have 3 messages");
  });
});
