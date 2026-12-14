import { useEffect, useState } from 'react';

interface AnswerPanelProps {
  answer: string | null;
  latencyMs: number | null;
  isLoading: boolean;
  onCopy?: () => void;
}

function formatLatency(ms: number): string {
  const rounded = Math.round(ms);
  return `${rounded.toLocaleString()} ms`;
}

export function AnswerPanel({
  answer,
  latencyMs,
  isLoading,
  onCopy,
}: AnswerPanelProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [answer]);

  const handleCopy = async () => {
    if (!answer) return;
    try {
      await navigator.clipboard.writeText(answer);
      setCopied(true);
      onCopy?.();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      className="answer-section"
      aria-labelledby="answer-heading"
      aria-busy={isLoading ? 'true' : 'false'}
    >
      <div className="answer-header">
        <h2 id="answer-heading" className="answer-heading">
          Response
        </h2>

        <div className="answer-meta">
          {latencyMs !== null && !isLoading ? (
            <span className="latency-readout">
              Latency: {formatLatency(latencyMs)}
            </span>
          ) : null}

          {answer && !isLoading ? (
            <button
              type="button"
              className="button button-ghost"
              onClick={handleCopy}
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          ) : null}
        </div>
      </div>

      {isLoading ? (
        <div className="loading-indicator">
          <progress className="loading-progress" aria-label="Generating response" />
          <p className="loading-text">Waiting for response from the backend...</p>
        </div>
      ) : answer !== null ? (
        <div className="answer-body">{answer}</div>
      ) : (
        <p className="answer-placeholder">
          Submit a question above to generate an answer from the FastAPI backend.
        </p>
      )}
    </section>
  );
}
