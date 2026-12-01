import { describe, expect, it } from "vitest";
import { validateCredentials } from "./validation";

describe("validateCredentials", () => {
  it("validates email and minimum password length", () => {
    expect(validateCredentials("bad", "password123")).toContain("correo");
    expect(validateCredentials("a@example.com", "short")).toContain("8 caracteres");
    expect(validateCredentials("a@example.com", "password123")).toBeNull();
  });
});
