# Vessel Market Performance Analysis Application

A small full-stack app that tracks vessel market performance region-wise, built
with Django REST Framework, PostgreSQL, and React.

## What it does

- **Office Admins** can enter a daily rate (market rate + hire rate + HS code)
  for a vessel, and view performance charts.
- **Office Users** are read-only — they can view the same dashboards but
  cannot add data.
- One dashboard shows a single vessel's **Hire vs Market Rate** over a date
  range, with the HS code visible on hover.
- Another dashboard shows the **aggregated hire vs market rate across all
  vessels** (HS code is intentionally left out here, since it isn't
  meaningful once rates are summed).

## Tech stack

| Layer     | Technology                                   |
|-----------|-----------------------------------------------|
| Database  | PostgreSQL                                    |
| Backend   | Django 4.2 + Django REST Framework + SimpleJWT |
| Frontend  | React 18 + React Router + Recharts + Axios    |

## Project structure

```
market-performance-app/
├── backend/
│   ├── config/          # Django project settings, urls
│   ├── accounts/        # Custom user model with roles (ADMIN / OFFICE_USER), JWT login
│   ├── core/             # Region, Vessel, DailyRate models + chart API endpoints
│   └── requirements.txt
└── frontend/
    └── src/
        ├── api/           # Axios instance (attaches JWT to requests)
        ├── context/       # AuthContext (login state, role)
        └── components/    # Login, Navbar, dashboards, Add Data form
```

## Backend setup

1. Create a PostgreSQL database:
   ```sql
   CREATE DATABASE market_performance_db;
   ```

2. Create a virtual environment and install dependencies:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate      # on Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. Copy `.env.example` to `.env` and fill in your own DB credentials and a
   random `SECRET_KEY`:
   ```bash
   cp .env.example .env
   ```

4. Run migrations:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. (Optional but recommended) Seed some demo data — regions, vessels, an
   admin user, an office user, and 90 days of rates:
   ```bash
   python manage.py seed_data
   ```
   This creates:
   - `admin1` / `Admin@123` (role: ADMIN)
   - `user1` / `User@123` (role: OFFICE_USER)

   Alternatively, create your own superuser with
   `python manage.py createsuperuser` and set its role via `/admin/`.

6. Run the server:
   ```bash
   python manage.py runserver
   ```
   API will be available at `http://localhost:8000/api/`.

## Frontend setup

```bash
cd frontend
npm install
npm start
```
The app runs at `http://localhost:3000` and expects the backend at
`http://localhost:8000/api` (see `src/api/axiosInstance.js` if you need to
change this).

## Key API endpoints

| Method | Endpoint                          | Who            | Purpose                                  |
|--------|------------------------------------|----------------|-------------------------------------------|
| POST   | `/api/auth/login/`                 | Everyone       | Login, returns JWT + role                 |
| GET    | `/api/regions/`                    | Logged in      | List regions                              |
| GET    | `/api/vessels/`                    | Logged in      | List vessels (filter with `?region=`)     |
| GET    | `/api/rates/vessel/<id>/`          | Logged in      | Time series for one vessel (with HS code) |
| GET    | `/api/rates/aggregated/`           | Logged in      | Daily sums across all vessels (no HS code)|
| POST   | `/api/rates/`                      | Admin only     | Add a new daily rate entry                |

Both GET-only endpoints accept optional `?from=YYYY-MM-DD&to=YYYY-MM-DD` query
params to filter by date range.

## Notes on design decisions

- Role checking is done both in the DRF permission class
  (`core/permissions.py`) and hidden on the frontend (nav link + route guard),
  so a non-admin can't add data even by hitting the URL directly.
- `DailyRate` has a `unique_together` constraint on `(vessel, date)` — one
  entry per vessel per day. This keeps the line charts simple to draw. If the
  real requirement needs multiple HS codes per vessel per day, that
  constraint would need to be relaxed and the chart endpoint updated to pick
  a rule for which value to plot.
- JWT access tokens are stored in `localStorage` for simplicity. For a
  production app, refresh-token rotation and httpOnly cookies would be worth
  adding.
