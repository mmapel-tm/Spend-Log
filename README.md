# SpendLog

Personal expense tracker with reports. React + Express + PostgreSQL.

Every visitor gets their own separate data (a visitor id is saved in the browser).

## Run on localhost (no deploy needed)

Fastest database: with Docker installed, run `docker compose up -d` and the default `.env` works as is.

1. Install Node.js 18 or newer and have a PostgreSQL database ready (local, Neon, or Vercel Postgres)
2. `.env` is already included. Replace `DATABASE_URL` in it with your own link if you are not using Docker. Put your database link in `DATABASE_URL`
3. Run:

```
npm install
npm run dev
```

4. Open http://localhost:5173

The tables are created automatically on the first request.

## Deploy on Vercel

1. Push this folder to GitHub (or run `vercel` in this folder)
2. Import the project in Vercel (Framework: Vite)
3. Add the environment variable `DATABASE_URL` (a Neon or Vercel Postgres link)
4. Deploy

## Folders

- `src/` React pages and components
- `server/` Express routes, database and validation
- `api/index.js` Vercel entry for the Express server
