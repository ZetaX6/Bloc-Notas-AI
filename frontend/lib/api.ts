export type Note = {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

const BASE_URL = "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${await response.text()}`);
  }
  return (await response.json()) as T;
}

export const api = {
  listNotes: () => request<Note[]>("/notes"),
  createNote: (payload: { title: string; content: string }) =>
    request<Note>("/notes", { method: "POST", body: JSON.stringify(payload) }),
  updateNote: (id: string, payload: { title?: string; content?: string }) =>
    request<Note>(`/notes/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteNote: (id: string) => request<{ ok: boolean }>(`/notes/${id}`, { method: "DELETE" }),
  summarize: (content: string) =>
    request<{ result: string }>("/ai/summarize", {
      method: "POST",
      body: JSON.stringify({ content })
    }),
  rewrite: (content: string, style: string) =>
    request<{ result: string }>("/ai/rewrite", {
      method: "POST",
      body: JSON.stringify({ content, style })
    }),
  extractTodos: (content: string) =>
    request<{ todos: string[] }>("/ai/extract-todos", {
      method: "POST",
      body: JSON.stringify({ content })
    })
};

