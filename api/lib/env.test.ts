import { describe, expect, it } from "vitest";
import { createEnv } from "./env";

describe("createEnv", () => {
  it("allows optional integrations to be disabled in development", () => {
    const result = createEnv({ NODE_ENV: "development" });

    expect(result.oauthEnabled).toBe(false);
    expect(result.aiEnabled).toBe(false);
    expect(result.databaseEnabled).toBe(false);
  });

  it("normalizes configured service URLs", () => {
    const result = createEnv({
      KIMI_AUTH_URL: "https://auth.example.com///",
      KIMI_OPEN_URL: "https://open.example.com/",
    });

    expect(result.kimiAuthUrl).toBe("https://auth.example.com");
    expect(result.kimiOpenUrl).toBe("https://open.example.com");
  });

  it("rejects malformed service URLs", () => {
    expect(() => createEnv({ KIMI_AUTH_URL: "not-a-url" })).toThrow(
      "KIMI_AUTH_URL must be a valid absolute URL",
    );
  });

  it("reports all missing production configuration", () => {
    expect(() => createEnv({ NODE_ENV: "production" })).toThrow(
      "APP_ID, APP_SECRET, DATABASE_URL, KIMI_AUTH_URL, KIMI_OPEN_URL",
    );
  });
});
