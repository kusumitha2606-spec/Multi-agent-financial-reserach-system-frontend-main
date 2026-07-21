import { client, withFallback } from "./client.js";
import { seedCompanies, seedMetrics, seedRedFlags } from "../mock/seed.js";

// GET /sessions/:id/documents — list documents in a session (seed + uploaded)
export async function listDocuments(sessionId) {
  return withFallback(
    () => client.get(`/sessions/${sessionId}/documents`),
    () => seedCompanies
  );
}

// POST /sessions/:id/documents (multipart) — upload a filing for the
// Document Agent to parse, chunk, embed, and index
export async function uploadDocument(sessionId, file, onProgress) {
  const form = new FormData();
  form.append("file", file);
  return withFallback(
    () =>
      client.post(`/sessions/${sessionId}/documents`, form, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (onProgress && evt.total) onProgress(Math.round((evt.loaded / evt.total) * 100));
        },
      }),
    () => {
      if (onProgress) onProgress(100);
      return {
        id: `doc-${Date.now()}`,
        company: file.name.replace(/\.[^/.]+$/, ""),
        ticker: "—",
        docType: "Uploaded filing",
        fiscalYear: "—",
        uploadedAt: new Date().toISOString(),
        status: "processing",
        pages: "—",
        sector: "—",
      };
    }
  );
}

// GET /documents/:id — status + metrics + red flags (poll while processing)
export async function getDocument(id) {
  return withFallback(
    () => client.get(`/documents/${id}`),
    () => seedCompanies.find((d) => d.id === id) || null
  );
}

// GET /documents/:id/metrics — Extraction Agent output
export async function getDocumentMetrics(id) {
  return withFallback(
    () => client.get(`/documents/${id}/metrics`),
    () => seedMetrics[id] || { highlights: [], citation: null }
  );
}

// GET /documents/:id/red-flags — Red Flag Agent output
export async function getDocumentRedFlags(id) {
  return withFallback(
    () => client.get(`/documents/${id}/red-flags`),
    () => seedRedFlags[id] || []
  );
}
