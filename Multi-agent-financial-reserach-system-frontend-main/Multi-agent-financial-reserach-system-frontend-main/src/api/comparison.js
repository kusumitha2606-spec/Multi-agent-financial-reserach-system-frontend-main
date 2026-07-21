import { client, withFallback } from "./client.js";
import { seedComparison } from "../mock/seed.js";

// POST /sessions/:id/compare { document_ids } — Comparison Agent output
export async function compareDocuments(sessionId, documentIds, metric) {
  return withFallback(
    () => client.post(`/sessions/${sessionId}/compare`, { document_ids: documentIds, metric }),
    () =>
      new Promise((resolve) => {
        setTimeout(() => resolve(seedComparison), 700);
      })
  );
}
