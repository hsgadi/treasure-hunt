# Treasure Hunter

A two-part implementation of the "Treasure Hunter" puzzle.

- **backend/** — NestJS REST API (chosen as a "similar or better" alternative to Java per the spec).
- **frontend/** — React + Redux Toolkit (Vite + TypeScript).

## Game rules (implemented)

- 5x5 board, 3 hidden treasures (positions are kept on the server only).
- Player enters a name, backend starts a game and assigns the board.
- On each turn the player may mark up to 3 cells; they are all checked in a **single** server call.
- For each selected cell the response returns either `isTreasure: true` or a `proximity` — the Chebyshev distance to the nearest treasure (so 1 = any of the 8 neighboring cells).
- Revealed cells stay revealed for the rest of the game.
- When all 3 treasures are found the game ends, the score (turn count) is stored, and the top 10 scores are shown.
- The same player can **resume** an in-progress game after the browser is restarted. The frontend persists the active `gameId` in `localStorage`; the backend also resumes by player name if a game is still active.

## Running

### Backend (NestJS, port 3001)

```bash
cd backend
npm install
npm run start:dev
```

Endpoints:

- `POST /game/start` — body `{ "playerName": "alice" }` → public game state
- `GET  /game/:id` — resume / fetch current state
- `POST /game/:id/reveal` — body `{ "positions": [{"row":0,"col":0}, ...] }` (1–3 items)
- `GET  /scores?limit=10` — top scores

### Frontend (Vite + React, port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api/*` to `http://localhost:3001`.

## Testing

### Backend

```bash
cd backend
npm test
```

### Frontend

```bash
cd frontend
npm test
```

### Suggested test pyramid

1. **Unit** — service & reducer logic (included).
2. **Integration** — Supertest against the NestJS app for each REST endpoint.
3. **E2E** — Playwright driving the React UI against a live backend.

## Notes

- Backend state is purely in-memory — scores and games are lost on restart.
- Board generation is a uniform random sample of 3 cells.
