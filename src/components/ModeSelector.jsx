const MODES = [
  { key: 'work', label: 'Work' },
  { key: 'shortBreak', label: 'Short Break' },
  { key: 'longBreak', label: 'Long Break' },
];

export default function ModeSelector({ mode, onSelect }) {
  return (
    <div className="mode-selector" role="tablist" aria-label="Timer mode">
      {MODES.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={mode === key}
          className={`mode-btn mode-btn--${key} ${mode === key ? 'is-active' : ''}`}
          onClick={() => onSelect(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
