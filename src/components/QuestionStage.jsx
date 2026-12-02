import { useState } from "react";

export default function QuestionStage({ label, question, onSubmit, loading }) {
  const [text, setText] = useState("");

  return (
    <div className="card">
      <p className="label">{label}</p>
      <h2>{question}</h2>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Explain in your own words…"
        disabled={loading}
      />
      <button onClick={() => onSubmit(text)} disabled={loading || text.trim().length < 10}>
        {loading ? "Analyzing…" : "Submit answer"}
      </button>
    </div>
  );
}