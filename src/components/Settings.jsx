const DURATION_FIELDS = [
  { key: 'workDuration', label: 'Work duration (minutes)' },
  { key: 'shortBreakDuration', label: 'Short break duration (minutes)' },
  { key: 'longBreakDuration', label: 'Long break duration (minutes)' },
];

export default function Settings({ settings, onUpdate, isOpen, onClose }) {
  if (!isOpen) return null;

  const handleDurationChange = (key) => (event) => {
    const value = Math.min(180, Math.max(1, Number(event.target.value) || 1));
    onUpdate({ [key]: value });
  };

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div
        className="settings-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="settings-panel__header">
          <h2>⚙ Settings</h2>
          <button
            type="button"
            className="settings-panel__close"
            onClick={onClose}
            aria-label="Close settings"
          >
            ✕
          </button>
        </div>

        {DURATION_FIELDS.map(({ key, label }) => (
          <div className="settings-field" key={key}>
            <label htmlFor={key}>{label}</label>
            <input
              id={key}
              type="number"
              min="1"
              max="180"
              value={settings[key]}
              onChange={handleDurationChange(key)}
            />
          </div>
        ))}

        <div className="settings-field settings-field--row">
          <label htmlFor="autoStart">Auto-start next session</label>
          <input
            id="autoStart"
            type="checkbox"
            className="switch"
            checked={settings.autoStart}
            onChange={(event) => onUpdate({ autoStart: event.target.checked })}
          />
        </div>

        <div className="settings-field settings-field--row">
          <label htmlFor="soundEnabled">Sound</label>
          <input
            id="soundEnabled"
            type="checkbox"
            className="switch"
            checked={settings.soundEnabled}
            onChange={(event) => onUpdate({ soundEnabled: event.target.checked })}
          />
        </div>
      </div>
    </div>
  );
}
