import { describe, expect, it } from "vitest";
import { authenticateRequest } from "./auth";

describe("authenticateRequest", () => {
  it("treats a request without a session cookie as anonymous", async () => {
    await expect(authenticateRequest(new Headers())).resolves.toBeNull();
  });
});
