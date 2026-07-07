import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

/**
 * POST /api/ai/chat
 *
 * Server-side AI chat endpoint powered by Vercel AI SDK.
 * Proxies requests to the configured OpenAI-compatible provider.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();

  if (!config.openaiApiKey) {
    throw createError({
      statusCode: 500,
      message: "AI_OPENAI_API_KEY is not configured on the server.",
    });
  }

  const body = await readBody(event);
  const { messages, model } = body;

  if (!messages || !Array.isArray(messages)) {
    throw createError({
      statusCode: 400,
      message: "messages array is required.",
    });
  }

  const openai = createOpenAI({
    apiKey: config.openaiApiKey,
  });

  const result = await generateText({
    model: openai.chat(model || config.public.ai.model),
    messages,
  });

  return { reply: result.text };
});
