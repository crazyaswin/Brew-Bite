let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function unlockOrderAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

export async function requestOrderNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  unlockOrderAudio();
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (!window.isSecureContext) {
    return 'denied';
  }
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function playReadyChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const start = ctx.currentTime + idx * 0.13;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.42);
    });
  } catch {
    // ignore
  }
}

export function triggerOrderReadyAlert(orderId: string): void {
  // 1. Mobile vibration pattern (requires HTTPS / secure context on Chrome Android)
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([300, 150, 300, 150, 400]);
    }
  } catch {
    // ignore
  }

  // 2. Pleasant cafe chime (works on HTTP too once unlocked by a tap)
  playReadyChime();

  // 3. System/Browser notification (requires HTTPS / secure context)
  try {
    if (
      typeof window !== 'undefined' &&
      window.isSecureContext &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      new Notification(`Order ${orderId} is Ready!`, {
        body: 'Your Brew & Bite order is ready for pickup at the counter.',
        icon: '/favicon.svg',
        tag: `order-ready-${orderId}`,
        requireInteraction: true,
      });
    }
  } catch {
    // ignore
  }
}
