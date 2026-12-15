<div align="center">

<img src="public/readme-banner.svg" alt="NUMA RUN — Outrun Extinction" width="100%">

<br>

### A THREE-LANE 3D ENDLESS RUNNER

Jump the cacti. Duck the flyers. Chase a new high score.

<br>

[![Next.js](https://img.shields.io/badge/Next.js-16-080807?style=for-the-badge&logo=nextdotjs&logoColor=EF6B1B)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-080807?style=for-the-badge&logo=react&logoColor=EF6B1B)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-080807?style=for-the-badge&logo=typescript&logoColor=EF6B1B)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-080807?style=for-the-badge&logo=threedotjs&logoColor=EF6B1B)](https://threejs.org/)

<br>

**[▶ PLAY NUMA RUN](#run-locally)** &nbsp; · &nbsp; **[CONTROLS](#controls)** &nbsp; · &nbsp; **[TECH STACK](#tech-stack)**

</div>

---

## The run

NUMA RUN is a browser-native arcade game and portfolio experience. Steer between three lanes, dodge obstacles, collect center-height shards, and save scores to the global leaderboard.

| `03` Lanes | `3D` WebGL | `50` Points per shard | `∞` Endless |
|:---:|:---:|:---:|:---:|

### Features

- **Three-lane gameplay** with keyboard controls and mobile swipe movement.
- **Jump and duck** to evade cacti and flying obstacles.
- **Reachable collectibles** placed at standing dino height.
- **Procedural 3D scene** with a low-poly dino, obstacles, lighting, and effects.
- **Scoreboard** backed by a database when configured.
- **Personal best and callsign** remembered on the current device.
- **Two-score history** per callsign: only that player's two highest scores are retained.
- **Light and dark modes** with system appearance as the default.
- **Responsive interface** with reduced-motion support, loading indicators, and accessible notifications.
- **Selected work gallery** with project screenshots and links.

## Controls

| Action | Keyboard | Mobile |
| --- | --- | --- |
| Change lanes | `A` / `D` or `←` / `→` | Swipe left / right |
| Jump | `Space`, `W`, or `↑` | Jump button |
| Duck | `S` or `↓` | Press and hold Duck |
| Pause / resume | `P` or `Esc` | Pause button |
| Restart | `R` | Run again |

## Tech stack

| Area | Technologies |
| --- | --- |
| Application | Next.js 16 App Router, React 19, TypeScript |
| Styling | Tailwind CSS v4, CSS theme tokens |
| 3D | Three.js, React Three Fiber, Drei |
| Motion and theme | Framer Motion, next-themes |
| Score persistence | Mongoose and a MongoDB-compatible database |
| Validation | Zod |
| Tests | Jest, React Testing Library |

## Run locally

### Requirements

- Node.js 20+
- npm
- Optional: a MongoDB-compatible database for global score persistence

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The game runs without database configuration. To enable score saving and global records, create `.env.local` from `.env.example` and set your database connection:

```env
MONGODB_URI=your-database-connection-string
```

Do not commit `.env.local` or share database credentials.

## Project gallery

Project details and image paths are configured in [`ProjectsSection.tsx`](src/components/sections/ProjectsSection.tsx). Put the Tactixx gallery images in `public/projects/`:

| File | Gallery image |
| --- | --- |
| `tactix1.png` | Tactixx project preview |
| `tactix2.png` | Tactixx project detail |

Files in `public/` are served from the site root, so the component references them as `/projects/tactix1.png` and `/projects/tactix2.png`.

## Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build |
| `npm start` | Run the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check TypeScript |
| `npm test -- --runInBand` | Run all tests |

## Project structure

```text
src/
├── app/                  # Pages, metadata, styles, and score API
├── components/
│   ├── game/             # Game orchestration, 3D canvas, HUD, overlays
│   ├── layout/           # Header, footer, theme toggle, notifications
│   └── sections/         # Landing page and project gallery
├── hooks/                # Personal best and sound preferences
├── lib/
│   └── game/engine.ts    # Game state, spawning, collision, and scoring
└── models/Score.ts       # Persistent score model
```

<div align="center">

---

**NUMA RUN™** · © 2026 NahomTewodros

*Extinction is inevitable.*

</div>
# habeshairon
