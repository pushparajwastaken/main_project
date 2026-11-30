import { describe, expect, test } from "bun:test";
import {
  firstFieldErrors,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  signInSchema,
  signUpSchema,
} from "./auth";

const validSignUp = {
  name: "Asha Rao",
  email: "asha@example.com",
  password: "correct horse",
  confirmPassword: "correct horse",
};

describe("signUpSchema", () => {
  test("accepts valid input", () => {
    expect(signUpSchema.safeParse(validSignUp).success).toBe(true);
  });

  test("normalizes email (trim + lowercase) and trims name", () => {
    const result = signUpSchema.parse({
      ...validSignUp,
      name: "  Asha Rao ",
      email: "  Asha@Example.COM ",
    });
    expect(result.email).toBe("asha@example.com");
    expect(result.name).toBe("Asha Rao");
  });

  test("does not trim passwords", () => {
    const pw = "  spaced pw  ";
    const result = signUpSchema.parse({
      ...validSignUp,
      password: pw,
      confirmPassword: pw,
    });
    expect(result.password).toBe(pw);
  });

  test.each([
    ["empty name", { name: "   " }, "name"],
    ["invalid email", { email: "not-an-email" }, "email"],
    ["empty email", { email: "" }, "email"],
    ["too-long email", { email: `${"a".repeat(250)}@x.io` }, "email"],
    ["missing email", { email: undefined }, "email"],
  ] as const)("rejects %s", (_label, patch, field) => {
    const result = signUpSchema.safeParse({ ...validSignUp, ...patch });
    expect(result.success).toBe(false);
    if (!result.success)
      expect(firstFieldErrors(result.error)[field]).toBeString();
  });

  test("enforces password length bounds", () => {
    const short = "a".repeat(PASSWORD_MIN_LENGTH - 1);
    const long = "a".repeat(PASSWORD_MAX_LENGTH + 1);
    const exactMin = "a".repeat(PASSWORD_MIN_LENGTH);
    const exactMax = "a".repeat(PASSWORD_MAX_LENGTH);
    const parse = (pw: string) =>
      signUpSchema.safeParse({
        ...validSignUp,
        password: pw,
        confirmPassword: pw,
      }).success;
    expect(parse(short)).toBe(false);
    expect(parse(long)).toBe(false);
    expect(parse(exactMin)).toBe(true);
    expect(parse(exactMax)).toBe(true);
  });

  test("reports mismatched confirmation on confirmPassword", () => {
    const result = signUpSchema.safeParse({
      ...validSignUp,
      confirmPassword: "different!",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(firstFieldErrors(result.error)).toEqual({
        confirmPassword: "Passwords do not match.",
      });
    }
  });

  test("strips unknown keys such as role (clients cannot set it)", () => {
    const result = signUpSchema.parse({ ...validSignUp, role: "admin" });
    expect("role" in result).toBe(false);
  });
});

describe("signInSchema", () => {
  test("accepts any non-empty password (length policy only applies at sign-up)", () => {
    expect(
      signInSchema.safeParse({ email: "a@b.co", password: "x" }).success,
    ).toBe(true);
  });

  test("rejects empty password and invalid email", () => {
    const result = signInSchema.safeParse({ email: "nope", password: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = firstFieldErrors(result.error);
      expect(errors.email).toBe("Enter a valid email address.");
      expect(errors.password).toBe("Enter your password.");
    }
  });

  test("rejects over-long password", () => {
    const password = "a".repeat(PASSWORD_MAX_LENGTH + 1);
    expect(signInSchema.safeParse({ email: "a@b.co", password }).success).toBe(
      false,
    );
  });
});
