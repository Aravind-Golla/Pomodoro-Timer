import { useEffect } from 'react';
import ModeSelector from './ModeSelector';
import TimerDisplay from './TimerDisplay';
import TimerControls from './TimerControls';

const AUTO_DISMISS_MS = 6000;

export default function Timer({
  mode,
  secondsLeft,
  totalSeconds,
  isRunning,
  onSelectMode,
  onStart,
  onPause,
  onReset,
  completionMessage,
  onDismissMessage,
}) {
  useEffect(() => {
    if (!completionMessage) return undefined;
    const timeoutId = setTimeout(onDismissMessage, AUTO_DISMISS_MS);
    return () => clearTimeout(timeoutId);
  }, [completionMessage, onDismissMessage]);

  return (
    <section className="timer-card" aria-label="Pomodoro timer">
      <ModeSelector mode={mode} onSelect={onSelectMode} />

      {completionMessage && (
        <div className="completion-banner" role="status">
          <span className="completion-banner__emoji" aria-hidden="true">
            {completionMessage.emoji}
          </span>
          <div>
            <p className="completion-banner__title">{completionMessage.title}</p>
            <p className="completion-banner__subtitle">{completionMessage.subtitle}</p>
          </div>
        </div>
      )}

      <TimerDisplay secondsLeft={secondsLeft} totalSeconds={totalSeconds} mode={mode} />

      <TimerControls isRunning={isRunning} onStart={onStart} onPause={onPause} onReset={onReset} />
    </section>
  );
}
