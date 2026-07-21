import { client, withFallback } from "./client.js";
import { seedChatReply } from "../mock/seed.js";

// GET /sessions/:id/chat — chat history for the session
export async function getChatHistory(sessionId) {
  return withFallback(
    () => client.get(`/sessions/${sessionId}/chat`),
    () => []
  );
}

// POST /sessions/:id/chat { query } — ask the Research Agent a
// multi-part question; returns step-by-step reasoning + citations
export async function askResearchAgent(sessionId, query) {
  return withFallback(
    () => client.post(`/sessions/${sessionId}/chat`, { query }),
    () =>
      new Promise((resolve) => {
        // Small artificial delay so the "thinking" state in the UI is visible
        setTimeout(() => resolve(seedChatReply(query)), 900);
      })
  );
}
