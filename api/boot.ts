import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { createOAuthCallbackHandler } from "./kimi/auth";
import { Paths } from "@contracts/constants";
import { z } from "zod";

const app = new Hono<{ Bindings: HttpBindings }>();

const chatRequestSchema = z.object({
  model: z.string().trim().min(1).max(100).default("kimi-latest"),
  messages: z
    .array(
      z.object({
        role: z.enum(["system", "user", "assistant"]),
        content: z.string().trim().min(1).max(8_000),
      }),
    )
    .min(1)
    .max(50),
  stream: z.literal(false).optional().default(false),
});

app.use(bodyLimit({ maxSize: 256 * 1024 }));
app.get(Paths.oauthCallback, createOAuthCallbackHandler());

// AI Chat proxy endpoint
app.post("/api/chat/completions", async (c) => {
  if (!env.aiEnabled) {
    return c.json({ error: "AI service is not configured" }, 503);
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    const body = chatRequestSchema.parse(await c.req.json());
    const controller = new AbortController();
    timeoutId = setTimeout(() => controller.abort(), 30_000);
    const response = await fetch(`${env.kimiOpenUrl}/api/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${env.appSecret}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      console.error("AI API error:", response.status);
      return c.json(
        { error: "AI service unavailable", status: response.status },
        502,
      );
    }

    const data = await response.json();
    return c.json(data);
  } catch (error) {
    console.error("Chat proxy error:", error);
    if (error instanceof z.ZodError) {
      return c.json({ error: "Invalid chat request" }, 400);
    }
    if (error instanceof Error && error.name === "AbortError") {
      return c.json({ error: "AI service timed out" }, 504);
    }
    return c.json({ error: "AI service unavailable" }, 502);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
});

app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});
app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));
app.onError((error, c) => {
  console.error("Unhandled API error:", error);
  return c.json({ error: "Internal server error" }, 500);
});

export default app;

if (env.isProduction) {
  const { serve } = await import("@hono/node-server");
  const { serveStaticFiles } = await import("./lib/vite");
  serveStaticFiles(app);

  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
