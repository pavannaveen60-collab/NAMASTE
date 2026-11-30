export type LanguageCode = "en" | "hi" | "kn" | "te" | "mixed" | "unknown";
export type ComplaintCategory = "garbage" | "pothole" | "streetlight" | "water_leakage" | "other";

export interface Complaint {
  id: number;
  tracking_id: string;
  category: ComplaintCategory;
  description: string;
  location: string;
  language: LanguageCode;
  status: "recorded";
  created_at: string;
}

export interface Reminder {
  id: number;
  title: string;
  due_at: string;
  created_at: string;
}

export interface VoiceAnalysis {
  language: LanguageCode;
  language_name: string;
  language_source: string;
  category: ComplaintCategory | null;
  intent: string;
}

export interface DemoBill {
  utility: string;
  consumer_id: string;
  amount: number;
  due_date: string;
  status: string;
  simulated: boolean;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new Error("NAMASTE could not reach its service. Check that the backend is running and try again.");
  }
  if (!response.ok) {
    let detail = `Request failed (${response.status}).`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) detail = body.detail;
    } catch {
      // Keep the HTTP status message when an error response has no JSON body.
    }
    throw new Error(detail);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  analyze: (text: string, recognitionLanguage: string) =>
    request<VoiceAnalysis>("/api/voice/analyze", {
      method: "POST",
      body: JSON.stringify({ text, recognition_language: recognitionLanguage }),
    }),
  createComplaint: (payload: Pick<Complaint, "category" | "description" | "location" | "language">) =>
    request<Complaint>("/api/complaints", { method: "POST", body: JSON.stringify({ ...payload, confirmed: true }) }),
  complaints: () => request<Complaint[]>("/api/complaints"),
  reminders: () => request<Reminder[]>("/api/reminders"),
  createReminder: (payload: Pick<Reminder, "title" | "due_at">) =>
    request<Reminder>("/api/reminders", { method: "POST", body: JSON.stringify(payload) }),
  deleteReminder: (id: number) => request<void>(`/api/reminders/${id}`, { method: "DELETE" }),
  lookupBill: (utility: string, consumerId: string) =>
    request<DemoBill>(`/api/bills/${encodeURIComponent(utility)}/${encodeURIComponent(consumerId)}`),
};
