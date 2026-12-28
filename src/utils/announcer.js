const MUTE_STORAGE_KEY = 'chainword_voice_muted_v1';

export function isVoiceMuted() {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setVoiceMuted(muted) {
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, String(Boolean(muted)));
  } catch {
    // Ignore storage errors
  }
}

export function cancelAnnouncement() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function announceTurn(playerName, letter, isYourTurn = false) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (isVoiceMuted() || !playerName) return;

  window.speechSynthesis.cancel();

  const text = isYourTurn
    ? `Your turn. Letter ${letter}.`
    : `${playerName}'s turn. Letter ${letter}.`;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.02;
  utterance.pitch = 1;
  utterance.volume = 0.9;

  window.speechSynthesis.speak(utterance);
}
