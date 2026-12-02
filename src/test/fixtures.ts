import type { AttachedFile, FileKind } from "@/lib/validation/file";
import type { AddressValues } from "@/lib/validation/address";
import type { IdentityValues } from "@/lib/validation/identity";
import type { PersonalInfo } from "@/lib/validation/personal-info";
import type { SelfieValues } from "@/lib/validation/selfie";

const SIGNATURES: Record<FileKind, number[]> = {
  pdf: [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37],
  png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  jpeg: [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46],
};

const MIME: Record<FileKind, string> = { pdf: "application/pdf", png: "image/png", jpeg: "image/jpeg" };

export function makeFile(kind: FileKind, name = `file.${kind === "jpeg" ? "jpg" : kind}`, size = 1024): File {
  const data = new Uint8Array(Math.max(size, 8));
  data.set(SIGNATURES[kind]);
  return new File([data], name, { type: MIME[kind] });
}

export function attached(kind: FileKind, name?: string): AttachedFile {
  const file = makeFile(kind, name);
  return { file, name: file.name, size: file.size, kind };
}

export const personalFixture: PersonalInfo = {
  fullName: "Maria Silva",
  email: "maria@example.com",
  phoneCountry: "BR",
  phoneNumber: "11912345678",
  birthDate: "1990-05-10",
  country: "BR",
};

export function addressFixture(): AddressValues {
  return {
    street: "Av. Paulista, 1000",
    city: "São Paulo",
    state: "SP",
    postalCode: "01310100",
    proofOfAddress: attached("pdf", "bill.pdf"),
  };
}

export function identityFixture(): IdentityValues {
  return {
    documentType: "rg",
    cpf: "52998224725",
    documentNumber: "123456789",
    documentFront: attached("png", "front.png"),
    documentBack: attached("png", "back.png"),
  };
}

export function selfieFixture(): SelfieValues {
  return { selfie: attached("jpeg", "selfie.jpg"), source: "camera" };
}
