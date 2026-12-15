import { describe, expect, it } from "vitest";
import { fieldErrors, scopingSchema } from "./scoping/schema";
import { safeNextPath } from "./site-url";

describe("scopingSchema", () => {
  it("normalizes valid input", () => {
    const parsed = scopingSchema.parse({ email: "  Alex@Company.COM ", company: " Meridian ", focusArea: "Enterprise RAG" });
    expect(parsed).toEqual({ email: "alex@company.com", company: "Meridian", focusArea: "Enterprise RAG" });
  });

  it("reports one friendly message per field", () => {
    const result = scopingSchema.safeParse({ email: "nope", company: "", focusArea: "Crypto" });
    expect(result.success).toBe(false);
    if (result.success) return;
    const errors = fieldErrors(result.error);
    expect(errors.email).toBe("That email doesn’t look right.");
    expect(errors.company).toBe("Tell us which company or team.");
    expect(errors.focusArea).toBeDefined();
  });

  it("asks for an email when empty", () => {
    const result = scopingSchema.safeParse({ email: "", company: "x", focusArea: "Autonomous Agent" });
    expect(!result.success && fieldErrors(result.error).email).toBe("Enter your work email.");
  });
});

describe("safeNextPath", () => {
  it("allows same-origin relative paths", () => {
    expect(safeNextPath("/dashboard?plan=pilot")).toBe("/dashboard?plan=pilot");
  });

  it.each(["https://evil.com", "//evil.com", "/\\evil.com", "dashboard", null, undefined, 42])(
    "rejects %s",
    (value) => {
      expect(safeNextPath(value)).toBe("/dashboard");
    },
  );
});
