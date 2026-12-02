import { afterEach, describe, expect, it, vi } from "vitest";
import { addressFixture, identityFixture, personalFixture, selfieFixture } from "@/test/fixtures";
import { clearDraft, DRAFT_KEY, readDraft, toDraft, writeDraft } from "./draft";

afterEach(() => vi.restoreAllMocks());

const full = {
  currentStep: 4 as const,
  completedSteps: [0, 1, 2, 3] as const,
  data: { personal: personalFixture, address: addressFixture(), identity: identityFixture(), selfie: selfieFixture() },
  pending: {},
};

describe("toDraft", () => {
  it("keeps only text values, never files or the selfie", () => {
    const draft = toDraft({ ...full, completedSteps: [...full.completedSteps] }, new Date("2026-12-01T12:00:00Z"));
    expect(draft).toEqual({
      version: 1,
      updatedAt: "2026-12-01T12:00:00.000Z",
      currentStep: 4,
      completedSteps: [0, 1, 2, 3],
      data: {
        personal: personalFixture,
        address: { street: "Av. Paulista, 1000", city: "São Paulo", state: "SP", postalCode: "01310100" },
        identity: { documentType: "rg", cpf: "52998224725", documentNumber: "123456789" },
      },
    });
    expect(JSON.stringify(draft)).not.toMatch(/selfie|bill\.pdf|front\.png|acceptedTerms/);
  });

  it("prefers values typed but not yet saved", () => {
    const draft = toDraft({ currentStep: 0, completedSteps: [0], data: { personal: personalFixture }, pending: { personal: { fullName: "Maria Souza" } } });
    expect(draft?.data.personal?.fullName).toBe("Maria Souza");
    expect(draft?.data.personal?.email).toBe("maria@example.com");
  });

  it("returns null when there is nothing to save", () => {
    expect(toDraft({ currentStep: 0, completedSteps: [], data: {}, pending: {} })).toBeNull();
    const untouched = { fullName: "", email: "", phoneCountry: "BR", phoneNumber: "", birthDate: "", country: "" };
    expect(toDraft({ currentStep: 0, completedSteps: [], data: {}, pending: { personal: untouched } })).toBeNull();
  });
});

describe("draft storage", () => {
  it("round-trips through localStorage", () => {
    const draft = toDraft({ currentStep: 1, completedSteps: [0], data: { personal: personalFixture }, pending: { address: { street: "Rua A" } } });
    writeDraft(draft);
    expect(readDraft()).toEqual(draft);
  });

  it("reads nothing and leaves storage alone when no draft is saved", () => {
    const removeItem = vi.spyOn(Storage.prototype, "removeItem");
    expect(readDraft()).toBeNull();
    expect(removeItem).not.toHaveBeenCalled();
  });

  it("deletes a draft with another version", () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 2, currentStep: 0, completedSteps: [], data: {} }));
    expect(readDraft()).toBeNull();
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
  });

  it("deletes corrupt JSON", () => {
    localStorage.setItem(DRAFT_KEY, "{not json");
    expect(readDraft()).toBeNull();
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
  });

  it("removes the key when written with nothing to save, and on clear", () => {
    localStorage.setItem(DRAFT_KEY, "{}");
    writeDraft(null);
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
    localStorage.setItem(DRAFT_KEY, "{}");
    clearDraft();
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
  });

  it("works without access to localStorage", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });
    expect(readDraft()).toBeNull();
    expect(() => writeDraft(toDraft({ currentStep: 0, completedSteps: [0], data: {}, pending: {} }))).not.toThrow();
    expect(() => clearDraft()).not.toThrow();
  });

  it("swallows storage failures", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readDraft()).toBeNull();
    expect(() => writeDraft(toDraft({ currentStep: 0, completedSteps: [], data: {}, pending: { personal: { fullName: "M" } } }))).not.toThrow();
    expect(() => clearDraft()).not.toThrow();
  });
});
