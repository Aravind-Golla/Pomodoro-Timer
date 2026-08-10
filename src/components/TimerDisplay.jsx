import { useMemo } from 'react';

const RADIUS = 110;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const MODE_LABELS = {
  work: 'Focus Time',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

function formatTime(totalSeconds) {
  const clamped = Math.max(0, totalSeconds);
  const minutes = Math.floor(clamped / 60).toString().padStart(2, '0');
  const seconds = Math.floor(clamped % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export default function TimerDisplay({ secondsLeft, totalSeconds, mode }) {
  const progress = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
  const offset = useMemo(() => CIRCUMFERENCE * (1 - progress), [progress]);

  return (
    <div className={`timer-display timer-display--${mode}`}>
      <svg className="timer-ring" viewBox="0 0 240 240" role="presentation">
        <circle className="timer-ring__bg" cx="120" cy="120" r={RADIUS} />
        <circle
          className="timer-ring__progress"
          cx="120"
          cy="120"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="timer-display__content">
        <span className="timer-display__label">{MODE_LABELS[mode]}</span>
        <span className="timer-display__time" aria-live="polite">
          {formatTime(secondsLeft)}
        </span>
      </div>
    </div>
  );
}
