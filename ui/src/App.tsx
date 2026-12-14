import { useEffect, useRef, useState } from 'react';
import { ChatApiError, postChat } from './api/chat';
import { AnswerPanel } from './components/AnswerPanel';
import { ErrorBanner } from './components/ErrorBanner';
import { QuestionForm } from './components/QuestionForm';
import { API_BASE_URL, GENERATION_DEFAULTS } from './config';

export function App() {
  const [question, setQuestion] = useState('');
  const [temperature, setTemperature] = useState<number>(GENERATION_DEFAULTS.temperature);
  const [maxNewTokens, setMaxNewTokens] = useState<number>(
    GENERATION_DEFAULTS.maxNewTokens,
  );
  const [seedText, setSeedText] = useState('');

  const [answer, setAnswer] = useState<string | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleGenerate = async (parsedSeed?: number) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setErrorMessage(null);
    setStatusAnnouncement('');

    try {
      const result = await postChat(
        {
          question: question.trim(),
          temperature,
          max_new_tokens: maxNewTokens,
          ...(parsedSeed !== undefined ? { seed: parsedSeed } : {}),
        },
        controller.signal,
      );

      setAnswer(result.answer);
      setLatencyMs(result.latency_ms);
      setStatusAnnouncement(
        `Response received in ${Math.round(result.latency_ms)} milliseconds.`,
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setStatusAnnouncement('Generation cancelled.');
        return;
      }

      if (err instanceof ChatApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('An unexpected error occurred while contacting the API.');
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
  };

  return (
    <div className="page-shell">
      <a href="#main-heading" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <header className="site-header">
        <p className="site-kicker">Fine-tuned Persona Interface</p>
        <h1 id="main-heading" className="site-title" tabIndex={-1}>
          Talk Like Elon
        </h1>
        <p className="site-subtitle">
          Ask a question and tune sampling parameters to generate a response from the
          project&apos;s FastAPI backend.
        </p>
      </header>

      <main className="workspace">
        <QuestionForm
          question={question}
          temperature={temperature}
          maxNewTokens={maxNewTokens}
          seedText={seedText}
          isLoading={isLoading}
          onQuestionChange={setQuestion}
          onTemperatureChange={setTemperature}
          onMaxNewTokensChange={setMaxNewTokens}
          onSeedTextChange={setSeedText}
          onSubmit={handleGenerate}
          onCancel={handleCancel}
        />

        {errorMessage ? (
          <ErrorBanner
            message={errorMessage}
            onDismiss={() => setErrorMessage(null)}
          />
        ) : null}

        <AnswerPanel
          answer={answer}
          latencyMs={latencyMs}
          isLoading={isLoading}
          onCopy={() => setStatusAnnouncement('Answer copied to clipboard.')}
        />
      </main>

      <footer className="site-footer">
        <span>
          Backend endpoint:{' '}
          <code className="endpoint-code">POST {API_BASE_URL}/chat</code>
        </span>
        <span>Configurable via VITE_API_BASE_URL</span>
      </footer>

      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {statusAnnouncement}
      </div>
    </div>
  );
}
