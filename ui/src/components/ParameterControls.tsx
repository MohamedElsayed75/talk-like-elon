import { useId, useState } from 'react';
import { GENERATION_DEFAULTS } from '../config';
import { RangeSlider } from './RangeSlider';

interface ParameterControlsProps {
  temperature: number;
  maxNewTokens: number;
  seedText: string;
  seedError: string | null;
  disabled?: boolean;
  onTemperatureChange: (value: number) => void;
  onMaxNewTokensChange: (value: number) => void;
  onSeedTextChange: (value: string) => void;
  onSeedBlur: () => void;
}

export function ParameterControls({
  temperature,
  maxNewTokens,
  seedText,
  seedError,
  disabled = false,
  onTemperatureChange,
  onMaxNewTokensChange,
  onSeedTextChange,
  onSeedBlur,
}: ParameterControlsProps) {
  const seedId = useId();
  const seedHintId = useId();
  const seedErrorId = useId();
  const [seedTouched, setSeedTouched] = useState(false);

  const showSeedError = seedTouched && Boolean(seedError);
  const seedDescribedBy = showSeedError ? `${seedHintId} ${seedErrorId}` : seedHintId;

  return (
    <fieldset className="controls-fieldset">
      <legend className="controls-legend">Generation parameters</legend>
      <div className="controls-grid">
        <RangeSlider
          label="Temperature"
          name="temperature"
          value={temperature}
          min={GENERATION_DEFAULTS.temperatureMin}
          max={GENERATION_DEFAULTS.temperatureMax}
          step={GENERATION_DEFAULTS.temperatureStep}
          formatValue={(val) => val.toFixed(2)}
          hint="Lower is more focused; higher increases variety."
          disabled={disabled}
          onChange={onTemperatureChange}
        />

        <RangeSlider
          label="Max new tokens"
          name="max_new_tokens"
          value={maxNewTokens}
          min={GENERATION_DEFAULTS.maxNewTokensMin}
          max={GENERATION_DEFAULTS.maxNewTokensMax}
          step={GENERATION_DEFAULTS.maxNewTokensStep}
          formatValue={(val) => `${val} tokens`}
          hint="Upper bound on generated response length."
          disabled={disabled}
          onChange={onMaxNewTokensChange}
        />
      </div>

      <div className="seed-row">
        <div className="seed-meta">
          <label className="field-label" htmlFor={seedId}>
            Seed (optional)
          </label>
          <p id={seedHintId} className="field-hint">
            Non-negative integer for reproducible sampling. Leave blank for random.
          </p>
          {showSeedError ? (
            <p id={seedErrorId} className="field-error">
              Error: {seedError}
            </p>
          ) : null}
        </div>
        <input
          id={seedId}
          name="seed"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          placeholder="e.g. 42"
          className={`text-input${showSeedError ? ' is-invalid' : ''}`}
          value={seedText}
          disabled={disabled}
          aria-invalid={showSeedError ? 'true' : 'false'}
          aria-describedby={seedDescribedBy}
          onChange={(event) => onSeedTextChange(event.target.value)}
          onBlur={() => {
            setSeedTouched(true);
            onSeedBlur();
          }}
        />
      </div>
    </fieldset>
  );
}
