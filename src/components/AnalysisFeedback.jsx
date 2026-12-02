function Block({ title, items, className }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className={className}>{title}</h3>
      <ul>
        {items.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
    </div>
  );
}

export default function AnalysisFeedback({ title, analysis, onContinue, buttonText }) {
  return (
    <div className="card">
      <p className="label">{title}</p>
      <p>
        Understanding score: <b>{analysis.confidenceScore}/100</b>
      </p>
      {analysis.feedback && <p>{analysis.feedback}</p>}
      <Block title="✅ What you got right" items={analysis.correctConcepts} className="ok" />
      <Block title="⚠️ What was missing" items={analysis.missingConcepts} className="missing" />
      <Block title="❌ Misconceptions" items={analysis.misconceptions} className="wrong" />
      {onContinue && <button onClick={onContinue}>{buttonText}</button>}
    </div>
  );
}