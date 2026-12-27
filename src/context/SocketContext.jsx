import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

const SOCKET_URL = import.meta.env.VITE_BACKEND_URL;
const PROFILE_STORAGE_KEY = 'chainword_profile_v1';

const loadSavedProfile = () => {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY)) || { name: '', avatar: '' };
  } catch {
    return { name: '', avatar: '' };
  }
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [gameState, setGameState] = useState(null);
  const [error, setError] = useState('');
  const [kickedNotice, setKickedNotice] = useState('');
  const [messages, setMessages] = useState([]);
  const [lastTurnFeedback, setLastTurnFeedback] = useState(null);
  const [profile, setProfile] = useState(loadSavedProfile);
  const [isEndingGame, setIsEndingGame] = useState(false);
  const endTriggeredRef = useRef(false);

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
    });

    setSocket(newSocket);

    newSocket.on('connect', () => setIsConnected(true));
    newSocket.on('disconnect', () => setIsConnected(false));

    newSocket.on('game_state_update', (updatedState) => {
      if (updatedState.status === 'PLAYING' || updatedState.status === 'LOBBY') {
        endTriggeredRef.current = false;
        setIsEndingGame(false);
      }
      if (updatedState.status === 'ENDED') {
        if (endTriggeredRef.current) return;
        endTriggeredRef.current = true;
        setIsEndingGame(false);
      }
      setGameState(updatedState);
      setError('');
    });

    newSocket.on('kicked_from_room', (msg) => {
      setKickedNotice(msg || 'You were removed by the host.');
      setGameState(null);
      setMessages([]);
      endTriggeredRef.current = false;
      setIsEndingGame(false);
    });

    newSocket.on('chat_message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    newSocket.on('word_submitted_feedback', (feedback) => {
      setLastTurnFeedback(feedback);
      setTimeout(() => setLastTurnFeedback(null), 3000);
    });

    newSocket.on('error_message', (msg) => {
      setError(msg);
      setIsEndingGame(false);
      setTimeout(() => setError(''), 4000);
    });

    return () => newSocket.close();
  }, []);

  const saveProfile = (nextProfile) => {
    const merged = { ...profile, ...nextProfile };
    setProfile(merged);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      setError('Avatar too large for localStorage; try a smaller image.');
    }
    if (socket && gameState) {
      socket.emit('update_profile', {
        roomCode: gameState.roomCode,
        playerName: merged.name,
        avatar: merged.avatar,
      });
    }
  };

  const createRoom = (playerName) => {
    const saved = loadSavedProfile();
    const finalName = (playerName || saved.name || 'Host').trim();
    saveProfile({ name: finalName });
    if (socket) socket.emit('create_room', { playerName: finalName, avatar: saved.avatar });
  };

  const joinRoom = (roomCode, playerName) => {
    const saved = loadSavedProfile();
    const finalName = (playerName || saved.name || 'Player').trim();
    saveProfile({ name: finalName });
    if (socket) socket.emit('join_room', { roomCode, playerName: finalName, avatar: saved.avatar });
  };

  const startGame = () => {
    endTriggeredRef.current = false;
    setIsEndingGame(false);
    if (socket && gameState) socket.emit('start_game', { roomCode: gameState.roomCode });
  };

  const submitWord = (word) => {
    if (socket && gameState) socket.emit('submit_word', { roomCode: gameState.roomCode, word });
  };

  const pressPass = () => {
    if (socket && gameState) socket.emit('press_pass', { roomCode: gameState.roomCode });
  };

  const kickPlayer = (targetPlayerId) => {
    if (socket && gameState) {
      socket.emit('kick_player', { roomCode: gameState.roomCode, targetPlayerId });
    }
  };

  const sendChatMessage = (text) => {
    if (socket && gameState) socket.emit('send_chat', { roomCode: gameState.roomCode, text });
  };

  const leaveRoom = () => {
    if (socket && gameState) {
      socket.emit('leave_room', { roomCode: gameState.roomCode });
      setGameState(null);
      setMessages([]);
      endTriggeredRef.current = false;
      setIsEndingGame(false);
    }
  };

  const endGame = () => {
    if (!socket || !gameState || isEndingGame || endTriggeredRef.current) return;
    setIsEndingGame(true);
    socket.emit('end_game', { roomCode: gameState.roomCode });
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        gameState,
        error,
        kickedNotice,
        clearKickedNotice: () => setKickedNotice(''),
        messages,
        lastTurnFeedback,
        profile,
        saveProfile,
        isEndingGame,
        createRoom,
        joinRoom,
        startGame,
        submitWord,
        pressPass,
        kickPlayer,
        sendChatMessage,
        leaveRoom,
        endGame,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};