import { useState, useEffect, useCallback } from 'react';
import useTimer from './hooks/useTimer';
import Timer from './components/Timer';
import SessionCounter from './components/SessionCounter';
import Settings from './components/Settings';
import ThemeToggle from './components/ThemeToggle';
import { requestNotificationPermission } from './utils/notifications';
import './App.css';

const THEME_KEY = 'pomodoro:theme';

const TITLE_META = {
  work: { emoji: '🍅', label: 'Focus Time' },
  shortBreak: { emoji: '☕', label: 'Break Time' },
  longBreak: { emoji: '☕', label: 'Break Time' },
};

function formatTime(totalSeconds) {
  const clamped = Math.max(0, totalSeconds);
  const minutes = Math.floor(clamped / 60).toString().padStart(2, '0');
  const seconds = Math.floor(clamped % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export default function App() {
  const timer = useTimer();
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const { emoji, label } = TITLE_META[timer.mode];
    document.title = `${formatTime(timer.secondsLeft)} - ${emoji} ${label}`;
  }, [timer.secondsLeft, timer.mode]);

  const handleStart = useCallback(() => {
    requestNotificationPermission();
    timer.start();
  }, [timer]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  return (
    <div className="app">
      <main className="app__card">
        <header className="app__header">
          <h1>🍅 Pomodoro</h1>
          <p className="app__tagline">Focus better. Work smarter.</p>
        </header>

        <Timer
          mode={timer.mode}
          secondsLeft={timer.secondsLeft}
          totalSeconds={timer.totalSeconds}
          isRunning={timer.isRunning}
          onSelectMode={timer.switchMode}
          onStart={handleStart}
          onPause={timer.pause}
          onReset={timer.reset}
          completionMessage={timer.completionMessage}
          onDismissMessage={timer.clearCompletionMessage}
        />

        <SessionCounter
          completedSessions={timer.completedSessions}
          onResetSessions={timer.resetSessions}
        />

        <p className="app__quote">&ldquo;Stay focused and productive.&rdquo;</p>

        <footer className="app__footer">
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => setIsSettingsOpen(true)}
          >
            ⚙ Settings
          </button>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </footer>
      </main>

      <Settings
        settings={timer.settings}
        onUpdate={timer.updateSettings}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
