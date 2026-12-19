# 3th Token

A 3-player bird token passing game. Node + Socket.IO backend, plain HTML/CSS/JS frontend.

## Run locally
Terminal 1:
    cd server
    npm install
    npm start

Terminal 2 (or use the VS Code "Live Server" extension on client/index.html):
    cd client
    npx serve .

Open the client page in 3 browser tabs. Create a room in one, join with the 4-digit code in the other two.

## Rules
- 3 players. Everyone picks 3 mystery tokens in turn (room creator first).
- Room creator passes one token to the next player, who then passes one on, and so on.
- DONE unlocks only after one full round of passing (3 passes).
- 1st and 2nd to finish win, last player loses.

## Deploy
- Backend (server/) -> Render Web Service (build: npm install, start: npm start)
- Put the Render URL into client/config.js (SERVER_URL)
- Frontend (client/) -> Netlify (publish directory: client, no build command)
