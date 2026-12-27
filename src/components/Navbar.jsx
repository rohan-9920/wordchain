import React, { useState } from 'react';
import { Sparkles, LogOut, Shield, HelpCircle, Wifi, WifiOff, X, UserCog, Upload } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

async function compressAvatarFile(file, size = 128) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(bitmap, 0, 0, size, size);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export const Navbar = () => {
  const { gameState, leaveRoom, socket, isConnected, profile, saveProfile } = useSocket();
  const [showHelp, setShowHelp] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [draftName, setDraftName] = useState(profile?.name || '');
  const [draftAvatar, setDraftAvatar] = useState(profile?.avatar || '');

  const me = gameState?.players.find((p) => p.id === socket?.id);

  const openProfileModal = () => {
    setDraftName(me?.name || profile?.name || '');
    setDraftAvatar(profile?.avatar || me?.avatar || '');
    setShowProfile(true);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressAvatarFile(file);
    setDraftAvatar(dataUrl);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    saveProfile({ name: draftName.trim(), avatar: draftAvatar });
    setShowProfile(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full px-6 py-4 border-b glass-card border-slate-800">
        <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
          {/* Left: Connection Status */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-bold tracking-wider uppercase transition ${
                isConnected
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400 animate-pulse'
              }`}
            >
              {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span className="hidden md:inline">{isConnected ? 'Connected' : 'Offline'}</span>
            </div>
          </div>

          {/* Center: Logo & Branding */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 shadow-lg shadow-purple-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-purple-200 to-indigo-300 leading-none">
                ChainWord
              </h1>
              <p className="text-[10px] text-slate-400 mt-0.5">Real-Time Multiplayer</p>
            </div>
          </div>

          {/* Right: Profile, Help, Host Badge & Leave */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openProfileModal}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 hover:bg-slate-700 text-slate-300 transition flex items-center gap-1.5"
              title="Profile Settings"
            >
              {profile?.avatar ? (
                <img src={profile.avatar} alt="Avatar" className="w-4 h-4 rounded-full object-cover" />
              ) : (
                <UserCog className="w-4 h-4" />
              )}
              <span className="hidden xl:inline text-[11px] font-medium">Profile</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="p-2 rounded-lg bg-slate-800/80 border border-slate-700 hover:bg-slate-700 text-slate-300 transition"
              title="How to Play Guide"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {gameState && (
              <>
                {me?.isHost && (
                  <span className="hidden lg:flex items-center gap-1 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold">
                    <Shield className="w-3 h-3" /> Host
                  </span>
                )}
                <div className="text-right hidden md:block mr-1">
                  <p className="text-[10px] text-slate-500 leading-tight">Playing as</p>
                  <p className="text-xs font-semibold text-purple-300 leading-tight">
                    {me?.name || profile?.name || 'Guest'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={leaveRoom}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs font-medium transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Leave</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Profile Settings Modal */}
      {showProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-sm p-6 glass-card rounded-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={() => setShowProfile(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:bg-slate-700 transition"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-black text-white">Profile Settings</h3>

            <div className="flex items-center gap-4">
              {draftAvatar ? (
                <img
                  src={draftAvatar}
                  alt="Preview"
                  className="w-16 h-16 rounded-full object-cover border border-purple-500/50"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-lg font-bold text-purple-300">
                  {(draftName || '?')[0]?.toUpperCase()}
                </div>
              )}
              <label className="cursor-pointer px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5 transition">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Display Name</label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-purple-500"
                maxLength={24}
              />
            </div>

            <div className="flex gap-2">
              {draftAvatar && (
                <button
                  type="button"
                  onClick={() => setDraftAvatar('')}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition"
                >
                  Clear Avatar
                </button>
              )}
              <button
                type="submit"
                className="flex-1 glass-button py-2.5 rounded-xl text-white font-bold text-xs"
              >
                Save to Browser
              </button>
            </div>
          </form>
        </div>
      )}

      {/* How to Play Guide Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-md p-6 glass-card rounded-2xl relative space-y-4 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-400 transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <HelpCircle className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-black text-white">How To Play</h3>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="p-3 bg-slate-900/50 border border-slate-800 rounded-xl">
                <p className="font-bold text-white mb-1">⛓️ Chain Rule</p>
                Play a valid word starting with the required letter; its last letter sets the next one.
              </div>
              <div className="p-3 bg-slate-900/50 border border-slate-800 rounded-xl">
                <p className="font-bold text-white mb-1">🏆 Scoring Parameters</p>
                Valid word: <span className="text-emerald-400 font-bold">+2 points</span>
                <br />
                Invalid, duplicate, or wrong-letter word: <span className="text-red-400 font-bold">-1 point</span>
              </div>
              <div className="p-3 bg-slate-900/50 border border-slate-800 rounded-xl">
                <p className="font-bold text-white mb-1">⏱️ 1/3 Vote Pass</p>
                Only non-active players can vote to pass. Once at least 1/3 of them pass, a 20s sudden-death timer starts.
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="w-full glass-button py-2.5 rounded-xl text-white font-bold text-xs"
            >
              Got it, let&apos;s play!
            </button>
          </div>
        </div>
      )}
    </>
  );
};