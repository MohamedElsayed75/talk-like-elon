import { useEffect, useId, useRef } from 'react';

interface RangeSliderProps {
  label: string;
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  formatValue?: (value: number) => string;
  hint?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export function RangeSlider({
  label,
  name,
  value,
  min,
  max,
  step,
  formatValue,
  hint,
  disabled = false,
  onChange,
}: RangeSliderProps) {
  const inputId = useId();
  const hintId = useId();
  const sliderRef = useRef<HTMLInputElement>(null);
  const displayValue = formatValue ? formatValue(value) : String(value);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    el.style.setProperty('--attr-min', String(min));
    el.style.setProperty('--attr-max', String(max));
    el.style.setProperty('--control-value', String(value));
  }, [min, max, value]);

  return (
    <div className="field">
      <div className="control-header">
        <label className="field-label" htmlFor={inputId}>
          {label}
        </label>
        <output className="control-value" htmlFor={inputId}>
          {displayValue}
        </output>
      </div>
      {hint ? (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      ) : null}
      <input
        ref={sliderRef}
        id={inputId}
        name={name}
        className="range-input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={displayValue}
        aria-describedby={hint ? hintId : undefined}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <div className="range-scale" aria-hidden="true">
        <span>{formatValue ? formatValue(min) : min}</span>
        <span>{formatValue ? formatValue(max) : max}</span>
      </div>
    </div>
  );
}
