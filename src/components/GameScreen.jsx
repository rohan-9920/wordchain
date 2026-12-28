import React, { useEffect, useRef, useState } from 'react';
import { Send, SkipForward, Clock, AlertCircle, StopCircle, Volume2, VolumeX } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { Scoreboard } from './Scoreboard';
import { ChatPanel } from './ChatPanel';
import {
  announceTurn,
  cancelAnnouncement,
  getVoicePrefs,
  setVoicePrefs,
} from '../utils/announcer';

export const GameScreen = () => {
  const {
    gameState,
    submitWord,
    pressPass,
    kickPlayer,
    socket,
    lastTurnFeedback,
    endGame,
    isEndingGame,
  } = useSocket();
  const [word, setWord] = useState('');
  const [voicePrefs, setVoicePrefsState] = useState(() => getVoicePrefs());
  const [showVoiceMenu, setShowVoiceMenu] = useState(false);
  const prevTurnRef = useRef({ turnId: null, letter: null });

  const currentTurnPlayer = gameState.players.find((p) => p.id === gameState.currentTurnPlayerId);
  const isMyTurn = gameState.currentTurnPlayerId === socket?.id;
  const me = gameState.players.find((p) => p.id === socket?.id);
  const myPassStatus = Boolean(gameState.passStatuses?.[socket?.id]);
  const voteMeta = gameState.passVoteMeta || { votes: 0, needed: 0 };
  const allVoiceMuted = !voicePrefs.myTurn && !voicePrefs.othersTurn;

  useEffect(() => {
    if (gameState.status !== 'PLAYING') {
      cancelAnnouncement();
      return;
    }

    const turnId = gameState.currentTurnPlayerId;
    const letter = gameState.currentLetter;
    if (!turnId || !letter) return;

    const changed =
      prevTurnRef.current.turnId !== turnId || prevTurnRef.current.letter !== letter;
    prevTurnRef.current = { turnId, letter };

    if (!changed) return;

    const targetIsMe = turnId === socket?.id;
    announceTurn(currentTurnPlayer?.name, letter, targetIsMe, voicePrefs);
  }, [
    gameState.currentTurnPlayerId,
    gameState.currentLetter,
    gameState.status,
    currentTurnPlayer?.name,
    socket?.id,
    voicePrefs,
  ]);

  useEffect(() => {
    return () => cancelAnnouncement();
  }, []);

  const updateVoicePref = (key) => {
    const next = setVoicePrefs({ [key]: !voicePrefs[key] });
    setVoicePrefsState(next);
    if (!next.myTurn && !next.othersTurn) {
      cancelAnnouncement();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!word.trim() || !isMyTurn) return;
    submitWord(word.trim());
    setWord('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 py-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[calc(100vh-6.5rem)] lg:overflow-hidden">
        {/* Left: Room Chat */}
        <aside className="order-3 lg:order-1 lg:col-span-3 min-h-0 h-full flex flex-col">
          <ChatPanel />
        </aside>

        {/* Center: Fixed Gameplay (no outer scroll) */}
        <main className="order-1 lg:order-2 lg:col-span-6 min-h-0 flex flex-col gap-4 overflow-hidden">
          {/* Status Header Banner */}
          <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Current Turn</p>
              <h2 className="text-2xl font-black text-white flex items-center gap-2 mt-1">
                <span className={isMyTurn ? 'text-purple-400' : 'text-white'}>
                  {isMyTurn ? 'Your Turn!' : `${currentTurnPlayer?.name}'s Turn`}
                </span>
              </h2>
            </div>

            <div className="flex items-center gap-3 relative">
              {/* Voice Announcer Options */}
              <button
                type="button"
                onClick={() => setShowVoiceMenu((prev) => !prev)}
                className={`p-2.5 rounded-xl border transition ${
                  allVoiceMuted
                    ? 'bg-slate-900/80 border-slate-800 text-slate-500 hover:text-slate-300'
                    : 'bg-purple-600/20 border-purple-500/40 text-purple-300 hover:bg-purple-600/30'
                }`}
                title="Turn Announcer Settings"
              >
                {allVoiceMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {showVoiceMenu && (
                <div className="absolute right-0 top-14 z-30 w-56 p-3 rounded-2xl bg-slate-950/95 border border-slate-800 shadow-xl space-y-2 text-left">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                    Voice Announcer
                  </p>
                  <button
                    type="button"
                    onClick={() => updateVoicePref('myTurn')}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs text-white transition"
                  >
                    <span>My Turn</span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        voicePrefs.myTurn
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {voicePrefs.myTurn ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateVoicePref('othersTurn')}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs text-white transition"
                  >
                    <span>Whose Turn</span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        voicePrefs.othersTurn
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {voicePrefs.othersTurn ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              )}

              <div className="flex items-center gap-4 bg-slate-900/80 px-5 py-3 rounded-2xl border border-slate-800">
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Must Start With</p>
                  <p className="text-xs text-slate-400">Previous Letter</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-2xl font-black text-white shadow-lg animate-pulse-glow">
                  {gameState.currentLetter}
                </div>
              </div>
            </div>
          </div>

          {/* Word Input, Feedback & Word History */}
          <div className="glass-card rounded-3xl p-6 text-center space-y-4 relative overflow-hidden flex-1 min-h-0 flex flex-col justify-between">
            <div className="space-y-4 shrink-0">
              {gameState.timerActive && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold animate-pulse">
                  <Clock className="w-4 h-4" />
                  <span>Pass Threshold Met! Sudden Death: {gameState.timeLeft}s remaining</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder={`Enter word starting with '${gameState.currentLetter}'...`}
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                    disabled={!isMyTurn}
                    className="w-full px-6 py-5 text-xl font-semibold rounded-2xl glass-input text-white text-center placeholder-slate-500 focus:outline-none focus:border-purple-500 disabled:opacity-50 transition"
                    autoFocus
                  />
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-purple-400">
                    {gameState.currentLetter}
                  </span>
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="submit"
                    disabled={!isMyTurn || !word.trim()}
                    className="glass-button px-8 py-3.5 rounded-xl text-white font-bold flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit (+2 pts)</span>
                  </button>

                  <button
                    type="button"
                    onClick={pressPass}
                    disabled={myPassStatus || isMyTurn}
                    className={`px-5 py-3.5 rounded-xl border text-sm font-bold flex items-center gap-2 transition ${
                      myPassStatus || isMyTurn
                        ? 'bg-slate-800/50 border-slate-700/50 text-slate-500 cursor-not-allowed'
                        : 'bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700'
                    }`}
                  >
                    <SkipForward className="w-4 h-4" />
                    <span>
                      {isMyTurn
                        ? `Pass Votes (${voteMeta.votes}/${voteMeta.needed})`
                        : myPassStatus
                        ? `Passed (${voteMeta.votes}/${voteMeta.needed})`
                        : `Vote Pass (${voteMeta.votes}/${voteMeta.needed})`}
                    </span>
                  </button>
                </div>
              </form>

              {lastTurnFeedback && (
                <div
                  className={`p-3 rounded-xl max-w-md mx-auto text-sm font-semibold flex items-center justify-center gap-2 ${
                    lastTurnFeedback.valid
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-red-500/20 text-red-300 border border-red-500/30'
                  }`}
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>{lastTurnFeedback.message}</span>
                </div>
              )}
            </div>

            {/* ONLY Word History scrolls */}
            <div className="pt-3 border-t border-slate-800/80 shrink-0">
              <p className="text-xs text-slate-400 font-semibold mb-2">Word History</p>
              <div className="flex flex-wrap justify-center gap-2 max-h-28 overflow-y-auto pr-1">
                {gameState.history.map((h, i) => (
                  <span
                    key={i}
                    className="text-xs px-3 py-1 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300"
                  >
                    {h.word} <span className="text-slate-500">({h.playerName})</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Host Controls */}
          {me?.isHost && (
            <div className="flex justify-end shrink-0">
              <button
                type="button"
                onClick={endGame}
                disabled={isEndingGame || gameState.status === 'ENDED'}
                className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 disabled:opacity-50 text-xs font-semibold flex items-center gap-2 transition"
              >
                <StopCircle className="w-4 h-4" />
                <span>{isEndingGame ? 'Ending...' : 'End Game (Host)'}</span>
              </button>
            </div>
          )}
        </main>

        {/* Right: Scrollable Leaderboard */}
        <aside className="order-2 lg:order-3 lg:col-span-3 min-h-0 h-full flex flex-col">
          <Scoreboard
            players={gameState.players}
            currentTurnPlayerId={gameState.currentTurnPlayerId}
            passStatuses={gameState.passStatuses}
            isHost={Boolean(me?.isHost)}
            myId={socket?.id}
            onKickPlayer={kickPlayer}
          />
        </aside>
      </div>
    </div>
  );
};
