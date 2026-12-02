# CampusConnect

CampusConnect is a responsive campus event discovery and registration app built from the Stitch screens and design system in `stitch_campusconnect_event_platform/`.

## Run locally

Start the FastAPI backend in one terminal:

```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload
```

Start the React development server in another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. Vite proxies `/api` requests to FastAPI at `http://127.0.0.1:8000`. The API documentation is at `http://127.0.0.1:8000/docs`.

To serve the built React app from FastAPI, build it before starting the backend:

```bash
cd frontend
npm run build
```

Then open `http://127.0.0.1:8000`.

When Supabase credentials are absent from `backend/.env`, the app uses a small in-memory preview dataset so you can explore the screens and try registrations. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in that file to use the connected database.

## Supabase event details

After creating the tables with `database/schema.sql`, apply `database/migrations/001_event_metadata.sql` once in the Supabase SQL editor. It adds event category, description, date, location, and cover fields while preserving users, events, and registrations. The API can still read the original schema, using the Stitch demo details for matching sample event titles.

The profile selector uses the seeded `student1@campus.edu` and `student2@campus.edu` student records from `database/schema.sql`.
