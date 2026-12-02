import AnalysisFeedback from "./AnalysisFeedback";

export default function ScoreSummary({ result, onRestart }) {
  return (
    <>
      <div className="card">
        <p className="label">Final result</p>
        <div className="score">{result.finalScore}/100</div>
        <p>
          First answer: <b>{result.initialScore}</b> · Follow-up answer:{" "}
          <b>{result.verificationScore}</b>
        </p>
        <p className="label">The follow-up counts 60% of the score because it is harder to fake.</p>
        <button onClick={onRestart}>Try another topic</button>
      </div>
      <AnalysisFeedback title="Feedback on your follow-up answer" analysis={result.analysis} />
    </>
  );
}