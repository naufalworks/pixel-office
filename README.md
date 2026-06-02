# Pixel Office

A gamified automation dashboard where virtual pixel avatars run your scheduled tasks in a living, breathing office environment. Hire workers, assign cron jobs, chat with AI-powered personalities, and watch your team operate from a pixel-art office diorama.

![Pixel Office](https://img.shields.io/badge/status-active-success) ![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue) ![React](https://img.shields.io/badge/React-18-61dafb) ![License](https://img.shields.io/badge/license-MIT-green)

---

## Features

- **Living Office World** — A pixel-art office with a manager's private room and open-plan bullpen. Avatars walk between desks, coffee machines, and water coolers when idle.
- **AI-Powered Chat** — Talk to any avatar via an OpenAI-compatible LLM. Each avatar has a unique personality that affects their dialogue style.
- **Cron Automation** — Assign scheduled tasks to avatars. They run on time, report results via mail, and update their status in real-time.
- **Mail System** — Receive in-game notifications when tasks complete, fail, or produce results.
- **Game Mechanics** — Earn XP and coins from completed tasks. Level up as your office grows.
- **Day/Night Cycle** — The office environment shifts based on real-world time.
- **Speech Bubbles** — Avatars randomly quip based on their personality and current status.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 6, TypeScript, Zustand (state management) |
| **Backend** | Express 4, better-sqlite3, node-cron, OpenAI SDK |
| **Styling** | Pure CSS with custom properties, CSS Grid, keyframe animations |
| **Database** | SQLite (WAL mode) via better-sqlite3 |
| **AI** | OpenAI-compatible API (works with OpenAI, Ollama, or any compatible endpoint) |

---

## Project Structure

```
pixel-office/
├── client/                    # React frontend
│   ├── public/
│   │   └── sprites/           # Pixel art SVG sprites (32x32)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Office.tsx         # Scene wrapper (loading/empty/room states)
│   │   │   ├── OfficeRoom.tsx     # Layered office room (wall, floor, props)
│   │   │   ├── AvatarSprite.tsx   # Walking/working avatar with speech bubbles
│   │   │   ├── HUD.tsx            # Game HUD (level, XP, coins, stats)
│   │   │   ├── ChatPanel.tsx      # Slide-in chat panel with AI
│   │   │   ├── Mailbox.tsx        # Mail inbox modal
│   │   │   ├── HireDialog.tsx     # Avatar creation form
│   │   │   └── ToastContainer.tsx # Game event notifications
│   │   ├── stores/
│   │   │   ├── avatarStore.ts     # Avatar CRUD state
│   │   │   ├── chatStore.ts       # Chat messages + AI interaction
│   │   │   ├── mailStore.ts       # Mail inbox state
│   │   │   └── gameStore.ts       # XP, coins, level, toasts, time-of-day
│   │   ├── config.ts              # API base URL config
│   │   ├── index.css              # Full design system + game world CSS
│   │   ├── App.tsx                # Root layout + event orchestration
│   │   └── main.tsx               # React entry point
│   ├── package.json
│   └── vite.config.ts
├── server/                    # Express backend
│   ├── data/                  # SQLite database (auto-created)
│   ├── src/
│   │   ├── db/
│   │   │   ├── database.ts        # DB connection + WAL mode
│   │   │   └── schema.sql         # Database schema
│   │   ├── routes/
│   │   │   ├── avatars.ts         # Avatar CRUD + automation scheduling
│   │   │   ├── chat.ts            # AI chat endpoint
│   │   │   ├── mail.ts            # Mail inbox operations
│   │   │   └── automations.ts     # Automation run history
│   │   ├── services/
│   │   │   ├── automationEngine.ts # Cron scheduling engine
│   │   │   ├── mailService.ts     # Mail creation helpers
│   │   │   └── seed.ts            # Initial data seeding
│   │   └── index.ts               # Express server entry
│   ├── package.json
│   └── tsconfig.json
├── shared/                    # Shared TypeScript types
│   ├── types.ts
│   └── package.json
├── .env.example               # Environment variable template
├── package.json               # Workspace root + scripts
└── tsconfig.base.json         # Shared TypeScript config
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (tested on v24)
- **npm** 9+ (workspaces support)

### Installation

```bash
# Clone the repository
git clone https://github.com/naufalworks/pixel-office.git
cd pixel-office

# Install all workspace dependencies
npm install

# Copy and configure environment variables
cp .env.example .env
```

### Environment Variables

Edit `.env` in the project root:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Server port |
| `CLIENT_URL` | `http://localhost:5173` | CORS origin for the client |
| `AI_BASE_URL` | `http://localhost:11434/v1` | OpenAI-compatible API endpoint |
| `AI_API_KEY` | `your-key-here` | API key (use any value for local Ollama) |
| `AI_MODEL` | `gpt-4o-mini` | Model name for chat completions |

### Running

```bash
# Start both client and server concurrently
npm run dev
```

- **Client**: [http://localhost:5173](http://localhost:5173)
- **Server**: [http://localhost:3001](http://localhost:3001)
- **Health check**: [http://localhost:3001/api/health](http://localhost:3001/api/health)

### Building for Production

```bash
# Build both client and server
npm run build

# Start production server
npm start --workspace=server
```

---

## API Reference

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server health check |

### Avatars

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/avatars` | List all avatars |
| `GET` | `/api/avatars/:id` | Get avatar by ID |
| `POST` | `/api/avatars` | Create a new avatar |
| `PATCH` | `/api/avatars/:id` | Update avatar fields |
| `DELETE` | `/api/avatars/:id` | Delete an avatar |

**Create Avatar** — `POST /api/avatars`

```json
{
  "name": "Data Dave",
  "personality": "You are a diligent and focused worker.",
  "spriteId": "worker_1",
  "automationType": "cron",
  "automationConfig": {
    "cron": "0 * * * *",
    "description": "Hourly data report"
  }
}
```

### Chat

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chat/send` | Send message to avatar, get AI reply |
| `GET` | `/api/chat/history/:avatarId` | Get chat history |

**Send Message** — `POST /api/chat/send`

```json
{
  "avatarId": "uuid-here",
  "message": "How's the task going?"
}
```

### Mail

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/mail` | List all mail (newest first) |
| `GET` | `/api/mail/unread-count` | Get unread mail count |
| `PATCH` | `/api/mail/:id/read` | Mark mail as read |
| `DELETE` | `/api/mail/:id` | Delete mail |

### Automations

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/automations/runs` | List recent automation runs |
| `GET` | `/api/automations/runs/:avatarId` | List runs for a specific avatar |

---

## Database Schema

The server uses SQLite with WAL mode. The database is auto-created at `server/data/pixel-office.db` on first boot.

```sql
avatars (id, name, role, personality, sprite_id, position_x, position_y,
         automation_type, automation_config, status, created_at)

memories (id, avatar_id, role, content, created_at)

mail (id, avatar_id, subject, body, type, read, created_at)

automation_runs (id, avatar_id, status, result, error, started_at, finished_at)
```

---

## Architecture

### Client Architecture

The frontend uses a **layered scene rendering** approach with pure CSS/DOM:

- **z-index tiers**: Wall (0) → Floor props (1) → Workstations (2) → Avatars (3) → Particles (4) → Speech bubbles (5) → Overlays (200+)
- **Walking behavior**: Idle avatars periodically walk between locations (coffee, water, snacks) using CSS `transition` on `left`/`bottom` properties
- **Speech bubbles**: Each avatar independently schedules random quips filtered by personality type and current status
- **Day/night cycle**: A `time-${period}` CSS class on the root element controls CSS custom properties for wall, floor, and sky colors
- **Event detection**: The app polls `/api/automations/runs` every 15 seconds and fires toast notifications + XP/coin rewards on new completed runs

### Server Architecture

- **Cron engine**: `node-cron` schedules tasks in memory per avatar. Tasks are reloaded from the database on server start.
- **AI integration**: Uses an OpenAI-compatible client. Works with OpenAI API, local Ollama, or any compatible endpoint. Each avatar's personality is injected as a system prompt.
- **Mail system**: Automation runs automatically create mail notifications on success/failure.
- **Input validation**: All routes validate UUIDs, string lengths, and enum values before database operations.

---

## Sprites

Pixel art sprites are 32x32 SVGs with `shape-rendering: crispEdges`, located in `client/public/sprites/`:

| Sprite | Description |
|--------|-------------|
| `manager.svg` | Boss character in a dark suit with gold tie |
| `worker_1.svg` | Worker in teal outfit |
| `worker_2.svg` | Worker in green outfit |
| `worker_3.svg` | Worker in red outfit |
| `worker_4.svg` | Worker in yellow outfit |

Sprites are rendered at 64x64 in the UI with `image-rendering: pixelated` for crisp scaling.

---

## Scripts

```bash
npm run dev              # Start client + server concurrently
npm run dev:client       # Start client only (Vite dev server)
npm run dev:server       # Start server only (tsx watch)
npm run build            # Build client + server for production
```

---

## License

MIT — see [LICENSE](LICENSE) for details.
