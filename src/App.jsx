import React from 'react';
import { SocketProvider, useSocket } from './context/SocketContext';
import { Navbar } from './components/Navbar';
import { HomeScreen } from './components/HomeScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { GameScreen } from './components/GameScreen';
import { GameOverModal } from './components/GameOverModal';

const MainLayout = () => {
  const { gameState, kickedNotice, clearKickedNotice } = useSocket();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {!gameState && kickedNotice && (
          <div className="max-w-xl mx-auto mt-6 px-4">
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm flex items-center justify-between gap-3">
              <span>{kickedNotice}</span>
              <button
                type="button"
                onClick={clearKickedNotice}
                className="text-xs font-semibold underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
        {!gameState && <HomeScreen />}
        {gameState?.status === 'LOBBY' && <LobbyScreen />}
        {gameState?.status === 'PLAYING' && <GameScreen />}
        {gameState?.status === 'ENDED' && <GameOverModal />}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <SocketProvider>
      <MainLayout />
    </SocketProvider>
  );
}