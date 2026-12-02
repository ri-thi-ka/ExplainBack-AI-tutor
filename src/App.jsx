import { useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";
import { startSession, submitAnswer, submitVerification } from "./api";
import TopicPicker from "./components/TopicPicker";
import QuestionStage from "./components/QuestionStage";
import AnalysisFeedback from "./components/AnalysisFeedback";
import ScoreSummary from "./components/ScoreSummary";

export default function App() {
  const [stage, setStage] = useState("pick"); // pick | learn | initial | feedback | verification | summary
  const [sessionId, setSessionId] = useState(null);
  const [topic, setTopic] = useState("");
  const [explanation, setExplanation] = useState("");
  const [question, setQuestion] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [followUp, setFollowUp] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Runs an API call with shared loading and error handling
  async function run(fn) {
    setLoading(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const pickTopic = (t) =>
    run(async () => {
      const d = await startSession(t);
      setTopic(t);
      setSessionId(d.sessionId);
      setExplanation(d.explanation);
      setQuestion(d.question);
      setStage("learn");
    });

  const answerInitial = (text) =>
    run(async () => {
      const d = await submitAnswer(sessionId, text);
      setAnalysis(d.analysis);
      setFollowUp(d.followUpQuestion);
      setStage("feedback");
    });

  const answerVerification = (text) =>
    run(async () => {
      const d = await submitVerification(sessionId, text);
      setResult(d);
      setStage("summary");
    });

  function restart() {
    setStage("pick");
    setSessionId(null);
    setTopic("");
    setExplanation("");
    setQuestion("");
    setAnalysis(null);
    setFollowUp("");
    setResult(null);
    setError("");
  }

  return (
    <div className="app">
      <h1>AI Concept Tutor</h1>
      {topic && <p className="label">Topic: {topic}</p>}

      <div className="stage">
        {error && <p className="err">⚠️ {error}</p>}
        {loading && <p className="label">Thinking… this can take a few seconds.</p>}

        {stage === "pick" && <TopicPicker onPick={pickTopic} loading={loading} />}

        {stage === "learn" && (
          <div className="card">
            <p className="label">Step 1: Learn the basics</p>
            <ReactMarkdown>{explanation}</ReactMarkdown>
            <button onClick={() => setStage("initial")}>
              I've read it. Ask me a question
            </button>
          </div>
        )}

        {stage === "initial" && (
          <QuestionStage
            key="initial"
            label="Question 1 of 2"
            question={question}
            onSubmit={answerInitial}
            loading={loading}
          />
        )}

        {stage === "feedback" && (
          <AnalysisFeedback
            title="Feedback on your first answer"
            analysis={analysis}
            onContinue={() => setStage("verification")}
            buttonText="Continue to the follow-up question"
          />
        )}

        {stage === "verification" && (
          <QuestionStage
            key="verification"
            label="Question 2 of 2 (follow-up)"
            question={followUp}
            onSubmit={answerVerification}
            loading={loading}
          />
        )}

        {stage === "summary" && <ScoreSummary result={result} onRestart={restart} />}
      </div>
    </div>
  );
}