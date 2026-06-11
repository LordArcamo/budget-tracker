# Peso Budget Tracker

A React and Supabase personal finance app for budgets, transactions, payables, and savings goals.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Without Supabase environment values, the app runs in local demo mode using browser storage.

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open the Supabase SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql).
3. Copy `.env.example` to `.env.local`.
4. Add the project URL and publishable/anon key from Supabase project settings.
5. In Authentication settings, add your local and deployed URLs to the allowed redirect URLs.

Only the public publishable/anon key belongs in the frontend. Never add the service-role key.

## GitHub Pages deployment

1. Create a GitHub repository and push this project to its `main` branch.
2. In repository **Settings > Secrets and variables > Actions**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. In **Settings > Pages**, select **GitHub Actions** as the source.
4. Push to `main` or run the deployment workflow manually.

The app uses hash-based routes so landing, login, and dashboard URLs work reliably on GitHub Pages.

## Commands

```bash
npm run dev
npm run build
npm run preview
```
