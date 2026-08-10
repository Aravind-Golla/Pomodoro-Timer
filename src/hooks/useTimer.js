import { useState, useEffect, useRef, useCallback } from 'react';
import { playCompletionSound } from '../utils/sound';
import { showNotification } from '../utils/notifications';

const SETTINGS_KEY = 'pomodoro:settings';
const SESSIONS_KEY = 'pomodoro:completedSessions';
const SESSIONS_BEFORE_LONG_BREAK = 4;
const TICK_INTERVAL_MS = 250;

export const DEFAULT_SETTINGS = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  autoStart: false,
  soundEnabled: true,
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function durationInSeconds(mode, settings) {
  if (mode === 'shortBreak') return settings.shortBreakDuration * 60;
  if (mode === 'longBreak') return settings.longBreakDuration * 60;
  return settings.workDuration * 60;
}

// Drives the whole Pomodoro workflow: countdown, mode transitions, session
// tracking, and persistence. Kept UI-free so it can be reused or tested
// independently of any component.
export default function useTimer() {
  const [settings, setSettings] = useState(() => loadFromStorage(SETTINGS_KEY, DEFAULT_SETTINGS));
  const [completedSessions, setCompletedSessions] = useState(() => loadFromStorage(SESSIONS_KEY, 0));
  const [mode, setMode] = useState('work');
  const [secondsLeft, setSecondsLeft] = useState(() => durationInSeconds('work', loadFromStorage(SETTINGS_KEY, DEFAULT_SETTINGS)));
  const [isRunning, setIsRunning] = useState(false);
  const [completionMessage, setCompletionMessage] = useState(null);

  const intervalRef = useRef(null);
  const endTimeRef = useRef(null);
  // Refs mirror the latest state so the interval callback (created once per
  // run) never reads stale values from an old render's closure.
  const settingsRef = useRef(settings);
  const modeRef = useRef(mode);
  const completedSessionsRef = useRef(completedSessions);

  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { completedSessionsRef.current = completedSessions; }, [completedSessions]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(completedSessions));
  }, [completedSessions]);

  // Keep the displayed time in sync with the active mode/duration whenever
  // the timer is idle (covers mount, mode switches, and settings edits).
  useEffect(() => {
    if (!isRunning) {
      setSecondsLeft(durationInSeconds(mode, settings));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, settings.workDuration, settings.shortBreakDuration, settings.longBreakDuration]);

  const finishSession = useCallback(() => {
    const finishedMode = modeRef.current;
    const currentSettings = settingsRef.current;

    if (currentSettings.soundEnabled) playCompletionSound();

    let nextMode;
    if (finishedMode === 'work') {
      const newCount = completedSessionsRef.current + 1;
      setCompletedSessions(newCount);
      nextMode = newCount % SESSIONS_BEFORE_LONG_BREAK === 0 ? 'longBreak' : 'shortBreak';
      setCompletionMessage({ emoji: '🎉', title: 'Work session completed!', subtitle: 'Time for a break.' });
      showNotification('🎉 Work session completed!', 'Time for a break.');
    } else {
      nextMode = 'work';
      setCompletionMessage({ emoji: '☕', title: 'Break completed!', subtitle: 'Ready for another Pomodoro?' });
      showNotification('☕ Break completed!', 'Ready for another Pomodoro?');
    }

    const nextDuration = durationInSeconds(nextMode, currentSettings);
    setMode(nextMode);
    setSecondsLeft(nextDuration);

    if (currentSettings.autoStart) {
      endTimeRef.current = Date.now() + nextDuration * 1000;
      setIsRunning(true);
    } else {
      setIsRunning(false);
    }
  }, []);

  useEffect(() => {
    if (!isRunning) return undefined;

    intervalRef.current = setInterval(() => {
      const remaining = Math.round((endTimeRef.current - Date.now()) / 1000);
      if (remaining <= 0) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        setSecondsLeft(0);
        finishSession();
      } else {
        setSecondsLeft(remaining);
      }
    }, TICK_INTERVAL_MS);

    return () => {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [isRunning, finishSession]);

  const start = useCallback(() => {
    if (isRunning) return;
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setIsRunning(true);
  }, [isRunning, secondsLeft]);

  const pause = useCallback(() => {
    if (!isRunning) return;
    const remaining = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
    setSecondsLeft(remaining);
    setIsRunning(false);
  }, [isRunning]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setCompletionMessage(null);
    setSecondsLeft(durationInSeconds(modeRef.current, settingsRef.current));
  }, []);

  const switchMode = useCallback((newMode) => {
    setIsRunning(false);
    setCompletionMessage(null);
    setMode(newMode);
    setSecondsLeft(durationInSeconds(newMode, settingsRef.current));
  }, []);

  const updateSettings = useCallback((partialSettings) => {
    setSettings((prev) => ({ ...prev, ...partialSettings }));
  }, []);

  const resetSessions = useCallback(() => setCompletedSessions(0), []);

  const clearCompletionMessage = useCallback(() => setCompletionMessage(null), []);

  return {
    mode,
    secondsLeft,
    totalSeconds: durationInSeconds(mode, settings),
    isRunning,
    completedSessions,
    settings,
    completionMessage,
    start,
    pause,
    reset,
    switchMode,
    updateSettings,
    resetSessions,
    clearCompletionMessage,
  };
}
