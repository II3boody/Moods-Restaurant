# MOODS Restaurant & Cafe

A bilingual restaurant ordering platform with a customer storefront, account dashboard, and administration portal.

- **API service:** [moods-restaurant.vercel.app](https://moods-restaurant.vercel.app)
- **API documentation:** [Swagger UI](https://moods-restaurant.vercel.app/docs)
- **Web storefront:** Not deployed yet.

## Overview

The application is split into two services:

- `front-end`: Next.js web application for the Arabic and English storefront, customer accounts, and admin dashboard.
- `back-end`: FastAPI REST API for authentication, catalog data, orders, reviews, contact messages, and administration.

## Features

- Arabic and English interface with right-to-left layout support.
- Product catalog with categories, search, offers, and bundles.
- Shopping cart, order placement, and customer order history.
- Customer accounts, saved addresses, password reset, and complaints.
- Admin and super-admin dashboards for managing products, orders, users, reviews, messages, and site settings.
- API documentation through Swagger UI and ReDoc.

## Technology

| Area | Technologies |
| --- | --- |
| Front end | Next.js 16, React 19, TypeScript, next-intl, Tailwind CSS, Sass |
| Back end | Python, FastAPI, SQLAlchemy, Pydantic, JWT |
| Development database | SQLite |
| Production database | PostgreSQL |

## Repository structure

```text
back-end/
  app/                 FastAPI application
  tests/               Backend tests
  .env.example         Backend environment variable template
  requirements.txt     Python dependencies

front-end/
  src/                 Next.js application source
  public/              Static assets
  package.json         Frontend scripts and dependencies
```

## Requirements

- Python 3.10 or newer
- Node.js 20.9 or newer
- npm

## Local development

Run the API and web application in separate terminals.

### 1. Configure and start the API

```powershell
cd back-end
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

On macOS or Linux, activate the virtual environment with:

```bash
source .venv/bin/activate
cp .env.example .env
```

Edit `back-end/.env` before starting the API. For local development, SQLite and the localhost CORS origin are configured in the example file. Replace the sample `SECRET_KEY` and default super-admin credentials with private values.

Start the API from the `back-end` directory:

```bash
uvicorn app.main:app --reload --port 8000
```

The API documentation is available at:

- Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
- ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)

### 2. Configure and start the front end

Create `front-end/.env.local` with the local API base URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

Install dependencies and start the development server from the `front-end` directory:

```bash
cd front-end
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tests and checks

Run backend tests from `back-end`:

```bash
pytest -q
```

Run frontend linting and a production build from `front-end`:

```bash
npm run lint
npm run build
```

## Deployment

GitHub stores the source code; it does not run this full-stack application. GitHub Pages is not suitable because the project requires a FastAPI service and dynamic Next.js routes.

A typical deployment uses:

1. **Vercel** for the Next.js application. Import this repository and set the project root directory to `front-end`.
2. **Render or Railway** for the FastAPI service. Set the service root directory to `back-end`, install dependencies with `pip install -r requirements.txt`, and use this start command:

   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```

3. **PostgreSQL** for production data. Set the backend `DATABASE_URL` to the provider's connection string.
4. Configure `NEXT_PUBLIC_API_URL` in Vercel to the public API URL ending in `/api/v1`. Configure the backend `CORS_ORIGINS` and `FRONTEND_URL` with the deployed Vercel URL.

The current Vercel URL serves the API only. Create a separate Vercel project for the `front-end` directory to publish the web storefront.

Set `SECRET_KEY` and the initial super-admin values through the hosting provider's environment settings. Do not commit `.env`, `.env.local`, passwords, database URLs, or other secrets to GitHub. See [`back-end/.env.example`](./back-end/.env.example) for the backend configuration options.

## Additional documentation

- [Backend setup and API details](./back-end/README.md)
- [Frontend package scripts](./front-end/package.json)
