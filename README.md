# Noor Foods

## Run locally

Start the services in this order — the database first, then the API:

### 1. Start the database

```powershell
docker compose up -d
```

Run this from `src/noor-foods-db/`. It starts Postgres on port `5433`
(database `noor_foods`) and, on first run with an empty volume, creates the
schema and seed data from `src/noor-foods-db/db/`.

### 2. Start the API

In VS Code, run **Terminal: Run Task** and select **Start Noor Foods API**.
When the server reports that startup is complete, open
<http://127.0.0.1:8001/>. The API also serves the frontend on the same origin,
so the app does not depend on a separate frontend server or cross-origin
requests.

To run it from a terminal instead:

```powershell
uv run python -m uvicorn noor_foods_api.main:app --app-dir src --host 127.0.0.1 --port 8001
```

Opening the pages on port `8001` (Products, Categories, Orders) is the
recommended way to use the app. VS Code Live Server on port `5500` also
works: the frontend automatically calls the API on port `8001` and CORS
allows `localhost`/`127.0.0.1` on any port. Do not open the HTML files
directly with `file://`.

### Troubleshooting

**“Failed to fetch” (red error) on Products, Categories or Orders** — the
browser cannot reach the API. This almost always means the API server on
port `8001` is not running (Live Server and the database being up is not
enough). Start it with step 2 above, then refresh the page (Ctrl+F5). After
a PC restart, both the database (step 1) and the API (step 2) must be
started again.