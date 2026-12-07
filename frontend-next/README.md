# MTCAO Bulan Tourism Portal (Next.js)

This is the Next.js App Router version of the MTCAO Vite frontend. It keeps the existing React pages, CSS, item and destination photos, and connects to the existing Laravel API.

## Run locally

1. Install Node.js if it is not installed.
2. Open a terminal in this folder.
3. Install the packages:

   ```bash
   npm install
   ```

4. Copy `.env.local.example` to `.env.local` (or create `.env.local`) and set the Laravel API URL:

   ```env
   NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
   ```

5. Start the Laravel backend in a separate terminal from its `backend` folder:

   ```bash
   php artisan serve
   ```

6. Start Next.js in this folder:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:5173`.

The Next.js app uses port 5173 to keep the existing local API/browser origin setup. If Laravel reports a CORS error, allow `http://localhost:5173` in the Laravel CORS settings.

## Pages

- `/` — Home
- `/attractions` — Attractions
- `/borrowing` — Borrowing
- `/register` — Tourist registration
- `/contacts` — Contact MTCAO
- `/reports` — Records and reports

Tailwind CSS v4 is configured through `postcss.config.mjs` and imported in `src/app/globals.css`. Existing page styles are retained while the app moves to Next.js routes.
