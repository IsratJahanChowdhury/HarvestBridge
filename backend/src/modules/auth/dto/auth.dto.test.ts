import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./auth.dto.ts";

describe("authentication request DTOs", () => {
  it("normalizes and accepts a valid farmer registration", () => {
    const result = registerSchema.parse({
      email: " Farmer@Example.com ",
      password: "SecurePass123",
      displayName: "  Example Farmer ",
      role: "FARMER",
    });

    expect(result.email).toBe("farmer@example.com");
    expect(result.displayName).toBe("Example Farmer");
  });

  it("rejects weak passwords", () => {
    const result = registerSchema.safeParse({
      email: "farmer@example.com",
      password: "weak",
      displayName: "Example Farmer",
      role: "FARMER",
    });

    expect(result.success).toBe(false);
  });

  it("normalizes login email", () => {
    const result = loginSchema.parse({
      email: " Buyer@Example.com ",
      password: "password",
    });

    expect(result.email).toBe("buyer@example.com");
  });
});
