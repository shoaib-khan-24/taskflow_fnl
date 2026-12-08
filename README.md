# TaskFlow

A simple personal Kanban workspace built with React, Express, PostgreSQL and Prisma. Create boards, organize tasks into lists, and drag cards to update their status or order. Each board belongs to its creator. The optional AI summary uses Gemini.

## Run locally (Windows PowerShell)

Use Node.js 24 and PostgreSQL. Create a database named `taskflow` in pgAdmin (or use an existing TaskFlow database). From the project root:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Edit `server/.env`: set your PostgreSQL connection string, a long random JWT secret and a Gemini API key from https://aistudio.google.com/apikey. To generate a secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Keep `CLIENT_URL=http://localhost:5173` and `NODE_ENV=development`. URL-encode special characters in database passwords. Set GEMINI_MODEL to a model available to your key if the default is unavailable. No client secret is needed.

Terminal 1:

```powershell
cd server
npm ci
npm run generate
npm run migrate
npm run dev
```

Terminal 2 (from root):

```powershell
cd client
npm ci
npm run dev
```

Open http://localhost:5173. Register or log in. Vite forwards `/api` requests to Express. Keep the client API URL `/api`.

## GitHub

Copy these files into your existing repository working directory (keep `.git` and your private `.env` files), or initialize a new repository in this extracted folder. Check `git status` and ensure no secrets are staged. Create an empty public repository on GitHub, then run:

```sh
git init
git add .
git commit -m "Complete TaskFlow Kanban application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/taskflow.git
git push -u origin main
```

If you already have a remote, use `git remote -v` and skip adding it again. Never force-push over existing work.

## Deploy (one Render web service + Neon PostgreSQL)

1. Create a Neon project at https://neon.tech and copy the PostgreSQL connection URL (prefer direct connection for migrations). Keep SSL parameters.
2. Create a Render Web Service at https://render.com, connect the GitHub repository, select Node and leave Root Directory empty (repository root). Choose an available plan.
3. Build command: `npm run build`. Start command: `npm start`.
4. Set environment variables: `NODE_VERSION=24.19.0` (or available Node 24 release), `NODE_ENV=production`, `DATABASE_URL` (Neon URL), `JWT_SECRET` (random secret), `CLIENT_URL` (exact Render HTTPS URL, no trailing slash), `GEMINI_API_KEY`, and optionally `GEMINI_MODEL`. Render supplies PORT. Do not set VITE_API_URL to localhost; leave it unset or `/api`.
5. Deploy. The build installs dependencies, builds React and generates Prisma Client. Startup applies committed migrations and starts Express, which serves both the frontend and API on the same origin. Health endpoint: `/api/health`.
6. Open the live URL, register a new account and test all features. Cloud data is separate from your local database. If using a free instance, allow for cold starts.

## Manual acceptance checklist

- Register, log in, refresh, log out; protected dashboard should redirect when signed out.
- Create two boards and switch between them. Rename a board and delete a spare board.
- Add, rename and delete a list; add, edit and delete a task (including priority and date).
- Drag a card into an empty list, between populated lists, and within one list. Refresh to confirm order and status persist.
- Generate AI summary with a configured key. Confirm error message when no key is configured.
- Register a second account: it must not see the first account's boards; direct API access to the first account's board ID should return 404.
- Test the live site after deployment, including refreshing `/login` and `/register`.

## Demo video (under five minutes)

Introduce the problem and stack, log in, create a board, add a task, move it to In Progress and refresh, generate a summary, then explain the API, ownership checks and PostgreSQL persistence. Mention future improvements such as collaboration, rate limiting and automated integration tests. Describe your actual contributions and any AI assistance honestly.

## Limitations

This is a small single-owner workspace, not a collaborative Trello clone. AI summary sends board titles, list titles and task titles, priorities and due dates to Gemini; avoid sensitive information. JWT logout clears the cookie but does not revoke a copied token. Production rate limiting, concurrency stress testing and full automated end-to-end tests are not included. The supplied dependency versions were preserved; installation and live database/API tests must be performed in an environment with npm access.
