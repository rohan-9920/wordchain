const VOICE_PREFS_KEY = 'chainword_voice_prefs_v1';

const DEFAULT_PREFS = {
  myTurn: true,
  othersTurn: true,
};

export function getVoicePrefs() {
  try {
    const raw = localStorage.getItem(VOICE_PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    return {
      myTurn: typeof parsed.myTurn === 'boolean' ? parsed.myTurn : DEFAULT_PREFS.myTurn,
      othersTurn:
        typeof parsed.othersTurn === 'boolean' ? parsed.othersTurn : DEFAULT_PREFS.othersTurn,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function setVoicePrefs(nextPrefs) {
  const merged = { ...getVoicePrefs(), ...nextPrefs };
  try {
    localStorage.setItem(VOICE_PREFS_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage errors
  }
  return merged;
}

export function cancelAnnouncement() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function announceTurn(playerName, letter, isYourTurn = false, prefs = getVoicePrefs()) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (isYourTurn && !prefs.myTurn) return;
  if (!isYourTurn && (!prefs.othersTurn || !playerName)) return;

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
