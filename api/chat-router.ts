import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { chatMessages } from "@db/schema";
import { eq } from "drizzle-orm";
import { env } from "./lib/env";
import { observable } from "@trpc/server/observable";
import { EventEmitter } from "events";

const chatEmitter = new EventEmitter();

export const chatRouter = createRouter({
  send: publicQuery
    .input(
      z.object({
        message: z.string().trim().min(1).max(8_000),
        sessionId: z.string().trim().min(1).max(255),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      // Save user message
      await db.insert(chatMessages).values({
        content: input.message,
        role: "user",
        sessionId: input.sessionId,
      });

      // Call AI API
      try {
        const response = await fetch(`${env.kimiOpenUrl}/api/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${env.appSecret}`,
          },
          body: JSON.stringify({
            model: "kimi-latest",
            messages: [
              { role: "system", content: "You are a helpful assistant for Meridian Architecture, a high-end architectural design firm. You help visitors learn about architecture, design principles, and the firm's services. Respond concisely and professionally." },
              { role: "user", content: input.message },
            ],
            stream: false,
          }),
        });

        if (!response.ok) {
          throw new Error(`AI API error: ${response.status}`);
        }

        const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
        const aiContent = data.choices?.[0]?.message?.content || "I'm sorry, I couldn't process your request.";

        // Save AI response
        const result = await db.insert(chatMessages).values({
          content: aiContent,
          role: "assistant",
          sessionId: input.sessionId,
        });

        chatEmitter.emit(`chat:${input.sessionId}`, { content: aiContent, id: Number(result[0].insertId) });

        return { success: true, response: aiContent };
      } catch (error) {
        console.error("Chat error:", error);
        const fallbackResponse = "I'm sorry, our AI assistant is temporarily unavailable. Please try again later or contact us directly.";
        await db.insert(chatMessages).values({
          content: fallbackResponse,
          role: "assistant",
          sessionId: input.sessionId,
        });
        return { success: false, response: fallbackResponse };
      }
    }),

  history: publicQuery
    .input(z.object({ sessionId: z.string().trim().min(1).max(255) }))
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select()
        .from(chatMessages)
        .where(eq(chatMessages.sessionId, input.sessionId))
        .orderBy(chatMessages.createdAt)
        .limit(50);
    }),

  subscribe: publicQuery
    .input(z.object({ sessionId: z.string().trim().min(1).max(255) }))
    .subscription(({ input }) => {
      return observable<{ content: string; id: number }>((emit) => {
        const handler = (data: { content: string; id: number }) => {
          emit.next(data);
        };
        chatEmitter.on(`chat:${input.sessionId}`, handler);
        return () => {
          chatEmitter.off(`chat:${input.sessionId}`, handler);
        };
      });
    }),
});
