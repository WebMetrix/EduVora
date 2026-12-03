let sharedAudioCtx = null;

function getAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Plays a lightweight synthesized chime using the Web Audio API.
 * @param {'default' | 'warning'} variant
 */
export function playAlertSound(variant = 'default') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;

    const now = ctx.currentTime;
    const notes =
      variant === 'warning'
        ? [
            { freq: 660, start: 0, dur: 0.12 },
            { freq: 520, start: 0.14, dur: 0.18 },
          ]
        : [
            { freq: 587.33, start: 0, dur: 0.11 }, // D5
            { freq: 880, start: 0.11, dur: 0.18 }, // A5
          ];

    notes.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);

      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(0.14, now + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    });

    return true;
  } catch {
    return false;
  }
}

export function isDesktopNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export async function requestDesktopPermission() {
  if (!isDesktopNotificationSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

export function showDesktopNotification({ title, body, tag, onClick }) {
  if (!isDesktopNotificationSupported() || Notification.permission !== 'granted') {
    return false;
  }
  try {
    const notif = new Notification(title, {
      body,
      tag,
      icon: '/Eduvora.png',
    });
    if (onClick) {
      notif.onclick = () => {
        window.focus();
        onClick();
        notif.close();
      };
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Fires desktop & sound alerts according to the agent's saved preferences.
 */
export function triggerSupportAlert({
  eventKey,
  title,
  body,
  tag,
  settings,
  force = false,
  onClick,
}) {
  if (!force && settings?.availability && settings.availability !== 'online') {
    return { desktopSent: false, soundPlayed: false, paused: true };
  }

  const pref = settings?.notifications?.[eventKey] || {};
  const shouldDesktop = force ? true : Boolean(pref.desktop);
  const shouldSound = force ? true : Boolean(pref.sound);

  const desktopSent = shouldDesktop
    ? showDesktopNotification({ title, body, tag, onClick })
    : false;

  const soundPlayed = shouldSound
    ? playAlertSound(eventKey === 'slaWarning' ? 'warning' : 'default')
    : false;

  return { desktopSent, soundPlayed, paused: false };
}