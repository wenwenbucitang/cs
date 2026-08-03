import { describe, expect, it, vi } from "vitest";

vi.mock("./lib/env", () => ({
  env: {
    appId: "",
    appSecret: "",
    isProduction: false,
    databaseUrl: "",
    kimiAuthUrl: "",
    kimiOpenUrl: "",
    ownerUnionId: "",
    oauthEnabled: false,
    aiEnabled: false,
    databaseEnabled: false,
  },
}));

import app from "./boot";

describe("API boot", () => {
  it("serves tRPC without optional OAuth configuration", async () => {
    const response = await app.request("http://localhost/api/trpc/ping");

    expect(response.status).toBe(200);
    expect(await response.text()).toContain('"ok":true');
  });

  it("returns an anonymous OAuth session when no cookie is present", async () => {
    const response = await app.request("http://localhost/api/trpc/auth.me");

    expect(response.status).toBe(200);
    expect(await response.text()).toContain('"json":null');
  });

  it("reports disabled optional integrations without crashing", async () => {
    const oauthResponse = await app.request(
      "http://localhost/api/oauth/callback",
    );
    const chatResponse = await app.request(
      "http://localhost/api/chat/completions",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "kimi-latest",
          messages: [{ role: "user", content: "Hello" }],
          stream: false,
        }),
      },
    );

    expect(oauthResponse.status).toBe(503);
    expect(chatResponse.status).toBe(503);
  });
});
