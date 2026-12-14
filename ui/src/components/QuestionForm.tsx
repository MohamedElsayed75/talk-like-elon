import { type FormEvent, type KeyboardEvent, useId, useRef, useState } from 'react';
import { ParameterControls } from './ParameterControls';

interface QuestionFormProps {
  question: string;
  temperature: number;
  maxNewTokens: number;
  seedText: string;
  isLoading: boolean;
  onQuestionChange: (value: string) => void;
  onTemperatureChange: (value: number) => void;
  onMaxNewTokensChange: (value: number) => void;
  onSeedTextChange: (value: string) => void;
  onSubmit: (parsedSeed?: number) => void;
  onCancel: () => void;
}

function validateQuestion(value: string): string | null {
  if (!value.trim()) {
    return 'Enter a question before generating a response.';
  }
  return null;
}

function validateSeed(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^\d+$/.test(trimmed)) {
    return 'Use digits only (0 or a positive whole number).';
  }
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num)) {
    return 'Enter a smaller whole number.';
  }
  return null;
}

export function QuestionForm({
  question,
  temperature,
  maxNewTokens,
  seedText,
  isLoading,
  onQuestionChange,
  onTemperatureChange,
  onMaxNewTokensChange,
  onSeedTextChange,
  onSubmit,
  onCancel,
}: QuestionFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const questionId = useId();
  const questionHintId = useId();
  const questionErrorId = useId();

  const [questionTouched, setQuestionTouched] = useState(false);
  const [submittedOnce, setSubmittedOnce] = useState(false);

  const questionError = validateQuestion(question);
  const seedError = validateSeed(seedText);
  const showQuestionError = (questionTouched || submittedOnce) && Boolean(questionError);

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    setSubmittedOnce(true);
    setQuestionTouched(true);

    if (questionError) {
      textareaRef.current?.focus();
      return;
    }

    if (seedError) {
      const seedEl = formRef.current?.elements.namedItem('seed') as HTMLInputElement | null;
      seedEl?.focus();
      return;
    }

    const trimmedSeed = seedText.trim();
    const parsedSeed = trimmedSeed ? Number(trimmedSeed) : undefined;
    onSubmit(parsedSeed);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (event.nativeEvent.isComposing || event.keyCode === 229) {
        return;
      }
      formRef.current?.requestSubmit();
    }
  };

  return (
    <form
      ref={formRef}
      className="question-form"
      noValidate
      onSubmit={handleFormSubmit}
    >
      <div className="field">
        <label className="field-label" htmlFor={questionId}>
          Question
        </label>
        <p id={questionHintId} className="field-hint">
          Press Enter to generate, or Shift+Enter for a new line.
        </p>
        <textarea
          ref={textareaRef}
          id={questionId}
          name="question"
          className={`question-textarea${showQuestionError ? ' is-invalid' : ''}`}
          placeholder="Ask about Mars colonization, electric vehicles, manufacturing, or first principles..."
          required
          value={question}
          disabled={isLoading}
          aria-invalid={showQuestionError ? 'true' : 'false'}
          aria-describedby={
            showQuestionError ? `${questionHintId} ${questionErrorId}` : questionHintId
          }
          onChange={(event) => onQuestionChange(event.target.value)}
          onBlur={() => setQuestionTouched(true)}
          onKeyDown={handleTextareaKeyDown}
        />
        {showQuestionError ? (
          <p id={questionErrorId} className="field-error">
            Error: {questionError}
          </p>
        ) : null}
      </div>

      <ParameterControls
        temperature={temperature}
        maxNewTokens={maxNewTokens}
        seedText={seedText}
        seedError={seedError}
        disabled={isLoading}
        onTemperatureChange={onTemperatureChange}
        onMaxNewTokensChange={onMaxNewTokensChange}
        onSeedTextChange={onSeedTextChange}
        onSeedBlur={() => undefined}
      />

      <div className="form-actions">
        <button
          type="submit"
          className="button button-primary"
          disabled={isLoading}
        >
          {isLoading ? 'Generating...' : 'Generate'}
        </button>

        {isLoading ? (
          <button
            type="button"
            className="button button-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
