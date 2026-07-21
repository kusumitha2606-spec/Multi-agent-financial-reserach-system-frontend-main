import { client, withFallback } from "./client.js";
import { seedReports } from "../mock/seed.js";

// GET /sessions/:id/reports — report history
export async function listReports(sessionId) {
  return withFallback(
    () => client.get(`/sessions/${sessionId}/reports`),
    () => seedReports
  );
}

// POST /sessions/:id/reports { document_ids } — trigger the Report Agent
export async function generateReport(sessionId, documentIds) {
  return withFallback(
    () => client.post(`/sessions/${sessionId}/reports`, { document_ids: documentIds }),
    () => ({
      id: `rpt-${Date.now()}`,
      title: "New analyst report",
      createdAt: new Date().toISOString(),
      documentIds,
      status: "generating",
      pages: null,
    })
  );
}

// GET /reports/:id — poll while status is "generating"
export async function getReport(id) {
  return withFallback(
    () => client.get(`/reports/${id}`),
    () => seedReports.find((r) => r.id === id) || { id, status: "ready", pages: 5 }
  );
}
