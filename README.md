ChainWord — Client

Real-time multiplayer word-chain game frontend built with React, Vite, Tailwind CSS, and Socket.IO Client.

Features

Real-Time Multiplayer Gameplay: Create or join rooms using 6-character room codes with live turn synchronization.

3-Column Desktop Layout:

Left: Tall, auto-scrolling Room Chat with system notifications.

Center: Fixed gameplay board with letter highlight, input box, feedback alerts, and an independently scrollable Word History.

Right: Independently scrollable Live Leaderboard so large rooms never stretch the page.

Profile Settings (localStorage): Upload a custom avatar (automatically compressed to a 128x128 JPEG data URL) and update your display name from the Navbar. Stored locally in your browser under chainword_profile_v1.

Player Point Ledger (i button): Click the info icon next to any player on the leaderboard to inspect their exact point gains (+2) and penalties (-1) with the associated words.

1/3 Pass Vote System: Non-active players can vote to pass; once at least 1/3 of eligible players vote pass, a 20-second sudden-death countdown begins.

Host Controls:

Remove (kick) players from either the Lobby or the active Game Leaderboard.

End the match cleanly for everyone with a single-shot lock to prevent duplicate end-game modals.

Tech Stack

React + Vite

Tailwind CSS

Socket.IO Client

lucide-react icons

canvas-confetti

Setup & Local Development

Install dependencies:

cd client
npm install


Configure environment variables:
Create a client/.env file:

# For local testing:
VITE_BACKEND_URL=http://localhost:5000

# For production (Render backend URL, no trailing slash):
# VITE_BACKEND_URL=https://your-service-name.onrender.com


Run the development server:

npm run dev


Open the URL shown in the terminal (usually http://localhost:5173).

Build for production:

npm run build


Deployment (Netlify)

Push the client/ repository to GitHub/GitLab.

Connect it to Netlify (existing netlify.toml handles routing/build settings).

In Site settings → Environment variables, add:

VITE_BACKEND_URL = your deployed Render backend URL (no trailing slash).

Trigger a redeploy whenever VITE_BACKEND_URL changes (Vite embeds VITE_* variables at build time).

Key Project Structure

client/
├── src/
│   ├── components/
│   │   ├── ChatPanel.jsx       # Auto-scrolling room chat
│   │   ├── GameOverModal.jsx   # Single-shot match summary + confetti
│   │   ├── GameScreen.jsx      # 3-column game shell + Word History scroll
│   │   ├── HomeScreen.jsx      # Create / Join room entry
│   │   ├── LobbyScreen.jsx     # Pre-game lobby with avatars & host kick
│   │   ├── Navbar.jsx          # Status badge, logo, Profile modal, Help modal
│   │   └── Scoreboard.jsx      # Scrollable leaderboard, (i) ledger, kick action
│   ├── context/
│   │   └── SocketContext.jsx   # Socket.IO state, profile sync, end-game guard
│   ├── App.jsx
│   └── main.jsx
├── .env
├── netlify.toml
└── package.json
