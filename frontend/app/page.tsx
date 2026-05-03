"use client";

import { useEffect, useMemo, useState } from "react";

import { api, type Note } from "../lib/api";

import CanvasBackground from "../components/CanvasBackground";

export default function HomePage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [style, setStyle] = useState("claro");
  const [aiOutput, setAiOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const selectedNote = useMemo(
    () => notes.find((note) => note.id === selectedId) ?? null,
    [notes, selectedId]
  );

  useEffect(() => {
    void loadNotes();
  }, []);

  useEffect(() => {
    if (!selectedNote) return;
    setTitle(selectedNote.title);
    setContent(selectedNote.content);
    setIsEditing(false);
  }, [selectedNote]);

  async function loadNotes() {
    try {
      const data = await api.listNotes();
      setNotes(data);
      if (!selectedId && data[0]) setSelectedId(data[0].id);
    } catch (err) {
      setError(String(err));
    }
  }

  async function onCreate() {
    setError(null);
    try {
      const created = await api.createNote({
        title: "Nueva nota",
        content: ""
      });
      setNotes((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setIsEditing(true);
      setAiOutput("");
    } catch (err) {
      setError(String(err));
    }
  }

  async function onSave() {
    if (!selectedId) return;
    setError(null);
    try {
      const updated = await api.updateNote(selectedId, { title, content });
      setNotes((prev) => prev.map((n) => (n.id === selectedId ? updated : n)));
      setIsEditing(false);
    } catch (err) {
      setError(String(err));
    }
  }

  async function onDelete() {
    if (!selectedId) return;
    setError(null);
    try {
      await api.deleteNote(selectedId);
      const next = notes.filter((n) => n.id !== selectedId);
      setNotes(next);
      setSelectedId(next[0]?.id ?? null);
      setAiOutput("");
    } catch (err) {
      setError(String(err));
    }
  }

  async function runAI(action: "summarize" | "rewrite" | "extract") {
    if (!content.trim()) return;
    setError(null);
    setLoading(true);
    try {
      if (action === "summarize") {
        const res = await api.summarize(content);
        setAiOutput(res.result);
      }
      if (action === "rewrite") {
        const res = await api.rewrite(content, style);
        setAiOutput(res.result);
      }
      if (action === "extract") {
        const res = await api.extractTodos(content);
        setAiOutput(res.todos.map((todo) => `- ${todo}`).join("\n"));
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <CanvasBackground />
      <main>
        <h1>Bloc Notas AI</h1>
      <p className="header-desc">Crea tus notas y potencia tu flujo de trabajo con Inteligencia Artificial.</p>

      {error ? (
        <div className="error-message">
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          {error}
        </div>
      ) : null}

      <div className="grid">
        <section className="card">
          <div className="actions" style={{ marginBottom: "20px" }}>
            <button className="primary" onClick={onCreate}>
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"></path></svg>
              Nueva
            </button>
            <button onClick={() => void loadNotes()}>
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            </button>
          </div>
          
          <div className="notes-list">
            {notes.map((note) => (
              <button
                key={note.id}
                className={`note-item ${selectedId === note.id ? "active" : ""}`}
                onClick={() => setSelectedId(note.id)}
              >
                <div className="note-title">{note.title || "Sin título"}</div>
                <div className="note-date">{new Date(note.updated_at).toLocaleString(undefined, {
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                })}</div>
              </button>
            ))}
            {!notes.length ? <p className="empty-state">Aún no hay notas. Crea una para comenzar.</p> : null}
          </div>
        </section>

        <section className="card" style={{ display: "flex", flexDirection: "column" }}>
          {!selectedId ? (
            <div className="empty-state" style={{ marginTop: "100px" }}>
              <svg width="64" height="64" fill="none" stroke="var(--text-muted)" strokeWidth="1" viewBox="0 0 24 24" style={{ margin: "0 auto 16px", display: "block", opacity: 0.5 }}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              Selecciona o crea una nota para empezar.
            </div>
          ) : (
            <>
              {!isEditing ? (
                <div className="paper-view">
                  <div className="paper-header">
                    <h2>{title || "Sin título"}</h2>
                    <div className="actions">
                      <button onClick={() => setIsEditing(true)}>
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                        Editar
                      </button>
                      <button className="danger" onClick={() => void onDelete()}>Eliminar</button>
                    </div>
                  </div>
                  <div className="paper-content">
                    {content || <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>Escribe algo para empezar...</span>}
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
                  <label className="label">Título</label>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título de la nota..." />

                  <label className="label">Contenido</label>
                  <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Escribe aquí tu nota..." style={{ flexGrow: 1 }} />

                  <div className="actions" style={{ marginTop: 24, justifyContent: "space-between" }}>
                    <div className="actions">
                      <button className="primary" onClick={() => void onSave()}>Guardar cambios</button>
                      <button onClick={() => setIsEditing(false)}>Cancelar</button>
                    </div>
                    <button className="danger" onClick={() => void onDelete()}>Eliminar</button>
                  </div>
                </div>
              )}

              {/* Controles de IA siempre disponibles si hay texto */}
              <div className="ai-controls">
                <h3>Potencia con IA</h3>
                <div className="actions" style={{ marginTop: "16px" }}>
                  <button disabled={loading || !content.trim()} onClick={() => void runAI("summarize")}>
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    Resumir
                  </button>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <select value={style} onChange={(e) => setStyle(e.target.value)} style={{ width: "120px" }}>
                      <option value="claro">Claro</option>
                      <option value="formal">Formal</option>
                      <option value="corto">Corto</option>
                    </select>
                    <button disabled={loading || !content.trim()} onClick={() => void runAI("rewrite")}>
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      Reescribir
                    </button>
                  </div>
                  <button disabled={loading || !content.trim()} onClick={() => void runAI("extract")}>
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
                    Extraer TODOs
                  </button>
                </div>

                {aiOutput || loading ? (
                  <>
                    <label className="label">Resultado de IA {loading && "(Procesando...)"}</label>
                    <textarea 
                      className="ai-textarea"
                      value={loading ? "La IA está pensando..." : aiOutput} 
                      onChange={(e) => setAiOutput(e.target.value)} 
                    />
                  </>
                ) : null}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
    </>
  );
}
