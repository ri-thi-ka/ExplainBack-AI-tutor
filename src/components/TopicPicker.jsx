import { useState } from "react";

const TOPICS = [
  "Machine Learning",
  "Neural Networks",
  "Turing Test",
  "Search Algorithms",
  "Natural Language Processing",
];

export default function TopicPicker({ onPick, loading }) {
  const [custom, setCustom] = useState("");

  return (
    <div className="card">
      <h2>Pick a topic</h2>
      <div className="topics">
        {TOPICS.map((t) => (
          <button key={t} onClick={() => onPick(t)} disabled={loading}>
            {t}
          </button>
        ))}
      </div>
      <p className="label">Or type your own topic:</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (custom.trim()) onPick(custom.trim());
        }}
      >
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="e.g. Reinforcement Learning"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !custom.trim()}>Start</button>
      </form>
    </div>
  );
}