// Wraps the browser Notification API. Every call is defensive so the app
// keeps working normally on browsers/devices where notifications are
// unsupported or denied — the in-app completion banner is the source of truth.
export function requestNotificationPermission() {
  if (typeof Notification === 'undefined') return;
  if (Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {});
  }
}

export function showNotification(title, body) {
  if (typeof Notification === 'undefined') return;
  if (Notification.permission !== 'granted') return;

  try {
    new Notification(title, { body });
  } catch {
    // Some platforms (e.g. mobile browsers) throw on direct construction.
  }
}
