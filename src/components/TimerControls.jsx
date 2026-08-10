export default function TimerControls({ isRunning, onStart, onPause, onReset }) {
  return (
    <div className="timer-controls">
      <button
        type="button"
        className="btn btn--primary"
        onClick={onStart}
        disabled={isRunning}
        aria-label="Start timer"
      >
        <span aria-hidden="true">▶</span> Start
      </button>
      <button
        type="button"
        className="btn btn--secondary"
        onClick={onPause}
        disabled={!isRunning}
        aria-label="Pause timer"
      >
        <span aria-hidden="true">⏸</span> Pause
      </button>
      <button
        type="button"
        className="btn btn--ghost"
        onClick={onReset}
        aria-label="Reset timer"
      >
        <span aria-hidden="true">↻</span> Reset
      </button>
    </div>
  );
}
