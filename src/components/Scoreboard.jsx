import React, { useState } from 'react';
import { Award, SkipForward, Info, UserMinus, X } from 'lucide-react';

export const Scoreboard = ({
  players,
  currentTurnPlayerId,
  passStatuses,
  isHost,
  myId,
  onKickPlayer,
}) => {
  const [selectedLedgerPlayer, setSelectedLedgerPlayer] = useState(null);
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <>
      <div className="glass-card rounded-2xl p-5 h-full min-h-0 flex flex-col">
        <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-800 shrink-0">
          <Award className="w-5 h-5 text-amber-400" />
          <h3 className="font-bold text-white text-base">Live Leaderboard</h3>
        </div>

        <div className="space-y-2.5 overflow-y-auto flex-1 min-h-0 pr-1 max-h-[380px] lg:max-h-none">
          {sortedPlayers.map((player, idx) => {
            const isTurn = player.id === currentTurnPlayerId;
            const hasPassed = Boolean(passStatuses?.[player.id]);
            const canKick = isHost && player.id !== myId;

            return (
              <div
                key={player.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition ${
                  isTurn
                    ? 'bg-purple-600/20 border-purple-500/60 shadow-lg shadow-purple-900/20'
                    : 'bg-slate-900/40 border-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`text-xs font-mono font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      idx === 0 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </span>

                  {player.avatar ? (
                    <img
                      src={player.avatar}
                      alt={player.name}
                      className="w-7 h-7 rounded-full object-cover border border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-purple-300 shrink-0">
                      {player.name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white flex items-center gap-1.5 truncate">
                      <span className="truncate">{player.name}</span>
                      {isTurn && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" title="Current Turn" />
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedLedgerPlayer(player)}
                        className="p-0.5 rounded hover:bg-slate-700/80 text-slate-400 hover:text-purple-300 shrink-0"
                        title="Point History"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </p>
                    <p className="text-xs text-slate-400">{player.score} pts</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {player.id === currentTurnPlayerId ? (
                    <span className="text-[10px] text-purple-300 font-semibold">Turn</span>
                  ) : hasPassed ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 text-amber-300 flex items-center gap-1">
                      <SkipForward className="w-3 h-3" /> Passed
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-500">Active</span>
                  )}

                  {canKick && (
                    <button
                      type="button"
                      onClick={() => onKickPlayer?.(player.id)}
                      className="p-1 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20"
                      title={`Remove ${player.name}`}
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedLedgerPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-sm p-5 glass-card rounded-2xl relative space-y-3">
            <button
              onClick={() => setSelectedLedgerPlayer(null)}
              className="absolute top-3.5 right-3.5 p-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-400"
            >
              <X className="w-4 h-4" />
            </button>
            <h4 className="text-base font-bold text-white">{selectedLedgerPlayer.name} — Point Log</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1 text-xs">
              {(selectedLedgerPlayer.pointHistory || []).length === 0 ? (
                <p className="text-slate-400">No point events recorded yet.</p>
              ) : (
                selectedLedgerPlayer.pointHistory.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-slate-200">{entry.reason}</p>
                      {entry.word && <p className="text-[11px] text-slate-400">Word: {entry.word}</p>}
                    </div>
                    <span className={`font-mono font-bold ${entry.delta >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {entry.delta >= 0 ? `+${entry.delta}` : entry.delta}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};