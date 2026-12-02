import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

const TOPICS = {
  "Machine Learning":
    "**Machine learning** lets computers learn patterns from data instead of being programmed with fixed rules.\n\nExample: show it thousands of labelled cat and dog photos, and it learns to tell them apart.",
  "Neural Network":
    "A **neural network** is layers of simple connected units (neurons) that pass numbers forward, adjusting their connections as they learn.\n\nExample: it's how phones recognise your face.",
  "Turing Test":
    "The **Turing Test** (Alan Turing, 1950) asks: can a machine chat so well that a human can't tell it from a person?",
  "Search Algorithms":
    "**Search algorithms** let an AI explore possible moves to reach a goal, like BFS, DFS and A*.\n\nExample: GPS finding the best route.",
};

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [doc, setDoc] = useState(null); // { name, text }
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function showTopic(name) {
    setMessages((m) => [
      ...m,
      { role: "user", content: `What is ${name}?` },
      { role: "assistant", content: TOPICS[name] },
    ]);
  }

  // Sends a question to the server and shows the answer as it streams in
  async function ask(text, activeDoc = doc) {
    const next = [...messages, { role: "user", content: text }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, document: activeDoc?.text }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Request failed.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...next, { role: "assistant", content: reply }]);
      }
      if (!reply) throw new Error("The AI returned an empty answer.");
    } catch (err) {
      setMessages([...next, { role: "assistant", content: `⚠️ ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    ask(text);
  }

  async function uploadPdf(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const newDoc = { name: file.name, text: data.text };
      setDoc(newDoc);
      await ask(
        "Analyze this PDF: give a short summary and the key points, in simple words.",
        newDoc
      );
    } catch (err) {
      setMessages((m) => [...m, { role: "assistant", content: `⚠️ ${err.message}` }]);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="app">
      <h1>AI Concept Tutor</h1>

      <div className="topics">
        {Object.keys(TOPICS).map((t) => (
          <button key={t} onClick={() => showTopic(t)}>{t}</button>
        ))}
        <label className="upload">
          {uploading ? "Reading PDF…" : "📄 Upload PDF"}
          <input
            type="file"
            accept="application/pdf"
            onChange={uploadPdf}
            disabled={uploading || loading}
            hidden
          />
        </label>
      </div>

      {doc && (
        <div className="docbar">
          Asking about: <b>{doc.name}</b>
          <button onClick={() => setDoc(null)}>Remove</button>
        </div>
      )}

      <div className="chat">
        {messages.length === 0 && (
          <p className="hint">Pick a topic, upload a PDF, or ask your own question.</p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.content ? <ReactMarkdown>{m.content}</ReactMarkdown> : "Thinking…"}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={doc ? "Ask a question about your PDF…" : "Ask about any AI concept…"}
        />
        <button type="submit" disabled={loading}>Send</button>
      </form>
    </div>
  );
}