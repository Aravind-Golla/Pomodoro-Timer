const SESSIONS_BEFORE_LONG_BREAK = 4;

function getMotivationalMessage(count) {
  if (count === 0) return "Let's get started! 🚀";
  if (count <= 2) return 'Great start! Keep going! 💪';
  if (count === 3) return 'Almost there! 🔥';
  return 'Excellent work today! 🎉';
}

export default function SessionCounter({ completedSessions, onResetSessions }) {
  const cyclePosition = completedSessions % SESSIONS_BEFORE_LONG_BREAK;

  return (
    <section className="session-counter" aria-label="Session progress">
      <div className="session-counter__total">
        <span className="session-counter__label">Completed Sessions</span>
        <span className="session-counter__value">🍅 {completedSessions}</span>
      </div>

      <div className="today-progress">
        <span className="today-progress__label">Today's Progress</span>
        <div className="today-progress__dots" aria-hidden="true">
          {Array.from({ length: SESSIONS_BEFORE_LONG_BREAK }, (_, i) => (
            <span key={i} className="today-progress__dot">
              {i < cyclePosition ? '🍅' : '○'}
            </span>
          ))}
        </div>
        <span className="today-progress__count">
          {cyclePosition} / {SESSIONS_BEFORE_LONG_BREAK} Pomodoros
        </span>
        <p className="today-progress__message">{getMotivationalMessage(completedSessions)}</p>
      </div>

      <button type="button" className="btn btn--ghost btn--small" onClick={onResetSessions}>
        Reset Sessions
      </button>
    </section>
  );
}
