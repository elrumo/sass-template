/**
 * Composable for interacting with Vercel AI SDK via the server API route.
 * Wraps the AI SDK chat completion flow for easy use in components.
 */
export function useAiChat() {
  const config = useRuntimeConfig();

  const messages = ref<Array<{ role: string; content: string }>>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  /**
   * Send a message to the AI and stream the response.
   */
  async function sendMessage(userMessage: string) {
    if (!userMessage.trim()) return;

    // Add user message
    messages.value.push({ role: "user", content: userMessage });
    isLoading.value = true;
    error.value = null;

    try {
      // Use Nuxt's $fetch to call the server API route
      const response = await $fetch<{ reply: string }>("/api/ai/chat", {
        method: "POST",
        body: {
          messages: messages.value,
          model: config.public.ai.model,
        },
      });

      messages.value.push({ role: "assistant", content: response.reply });
    } catch (e: any) {
      error.value = e.data?.message || e.message || "AI request failed";
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Clear all messages.
   */
  function clearMessages() {
    messages.value = [];
    error.value = null;
  }

  return {
    messages: readonly(messages),
    isLoading: readonly(isLoading),
    error: readonly(error),
    sendMessage,
    clearMessages,
  };
}
