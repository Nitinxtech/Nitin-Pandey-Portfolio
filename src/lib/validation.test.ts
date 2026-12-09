import { describe, expect, it } from "vitest";
import { contactSchema, flattenContactErrors } from "./validation";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "I'd love to talk about a collaboration opportunity.",
};

describe("contactSchema", () => {
  it("accepts a well-formed submission", () => {
    const result = contactSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("trims whitespace from text fields", () => {
    const result = contactSchema.safeParse({ ...valid, name: "  Ada  " });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.name).toBe("Ada");
  });

  it("rejects an empty name", () => {
    const result = contactSchema.safeParse({ ...valid, name: "" });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = contactSchema.safeParse({ ...valid, email: "not-an-email" });
    expect(result.success).toBe(false);
  });

  it("rejects a too-short message", () => {
    const result = contactSchema.safeParse({ ...valid, message: "hi" });
    expect(result.success).toBe(false);
  });

  it("rejects an over-long message", () => {
    const result = contactSchema.safeParse({ ...valid, message: "a".repeat(4001) });
    expect(result.success).toBe(false);
  });

  it("accepts a submission with no honeypot value", () => {
    const result = contactSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.company).toBe("");
  });

  it("rejects a submission where the honeypot was filled in", () => {
    const result = contactSchema.safeParse({ ...valid, company: "a bot filled this in" });
    expect(result.success).toBe(false);
  });
});

describe("flattenContactErrors", () => {
  it("maps each failing field to its first message", () => {
    const result = contactSchema.safeParse({ name: "", email: "bad", message: "hi" });
    expect(result.success).toBe(false);
    if (result.success) return;
    const errors = flattenContactErrors(result.error);
    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.message).toBeDefined();
  });
});
