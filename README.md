# 📦 InvTrack - Premium Inventory & Order Management System

InvTrack is an ultra-premium, high-fidelity SaaS dashboard designed for businesses to manage product catalogs, catalog databases, and transaction-safe sales order workflows. Built on a modular, production-grade stack, it combines an interactive **Vite + React SPA** client, a transactional **FastAPI Python REST API**, and a robust **PostgreSQL** database.

---

## ✨ Features & Premium Design Aesthetics

*   **Matte SaaS Styling**: High-contrast matte dark charcoal color palette (`#121212`, `#181818`, `#1f1f1f`) accented with harmonized growth alerts and active pastels.
*   **Sticky Search Action Header**: Top-sticky actions pane equipped with search bars, notification bell indicators, adjustments, and customized user profiles.
*   **Metric Growth stats**: 4-column KPI cards featuring percentage change badges, top-left icon boxes, and thin bottom-aligned progress bar trackers.
*   **Vertical Capsule Sales Trends**: Responsive capsule-shaped vertical SVG bar chart representing daily sales revenue metrics.
*   **Recent Activity bullet timeline**: Styled timeline tracking system changes (creation, stock warnings, completions) with relative timestamps and color-coded bulletins.
*   **Offline Fallback Engine**: Built-in, zero-dependency browser database fallback utilizing `localStorage`. Automatically pre-seeds a 124-product catalog, tracks client profiles, logs sales, and executes atomic transaction checks locally if the FastAPI API/PostgreSQL database is offline!
*   **Neon Form Glow & Vibration**: Input validation failures (such as duplicate SKUs, duplicate emails, or stock shortages) trigger a high-contrast HSL red glowing overlay backed by a horizontal card shake animation.
*   **Pill dot Badges**: Automatic CSS `::before` pseudo-element overlays that inject matching circle dots (`●`) inside state badges (In stock, Critical, Out of stock).
*   **Modular Tab Segmented Control**: Glassy capsule segmented selector tabs that trigger sliding fade-in slide-up transitions using React-key mappings on pane switches.

---

## 🛠️ System Architecture & Tech Stack

1.  **Frontend SPA**: Vite, React 18, React Router 6, Lucide icons, Vanilla CSS layout.
2.  **Backend REST API**: FastAPI, SQLAlchemy ORM, Uvicorn server, Pydantic email validators.
3.  **Database**: PostgreSQL 12+ (relational integrity rules, checks for stock quantity non-negativity `quantity >= 0`, and positive order quantities `quantity > 0`).

---

## 🚀 Local Development Setup

To run the application locally on your machine, follow these steps in separate terminal windows:

### 1. Launch PostgreSQL Database
Ensure you have Docker installed and run:
```powershell
# Spin up local PostgreSQL container with pre-populated seeds
.\run-postgres.ps1
```
*Note: This creates a persistent container named `invtrack-db` running PostgreSQL 15, exposing port `5432` with username `postgres` and password `adminpassword`.*

### 2. Launch FastAPI Python Backend
Initialize the virtual environment and boot the API server:
```powershell
# Installs pip dependencies (fastapi, uvicorn, sqlalchemy, psycopg2-binary) and boots Uvicorn
.\run-backend.ps1
```
*The API gateway boots at: **http://localhost:8000** (interactive documentation available at `/docs`).*

### 3. Launch Vite + React Frontend
Boot the React compiler and HMR dev server:
```powershell
# Installs node modules and starts the Vite gateway
.\run-frontend.ps1
```
*Open your browser and navigate to: **http://localhost:3000**.*

---

## 🐳 Docker & Multi-Container Orchestration

InvTrack is fully containerized for production-grade environments. We use a **two-stage builder pattern** to serve the React SPA with no Node.js footprint in production, alongside persistent DB containers.

### Core Configurations
*   **`Dockerfile.backend`**: Employs `python:3.11-slim` with compiled postgres system tools to serve the Uvicorn gateway.
*   **`Dockerfile.frontend`**: Stage 1 uses `node:18-alpine` to compile source code. Stage 2 mounts the `/dist` directory into `nginx:alpine` for static serving.
*   **`nginx.conf`**: Configures try_files fallbacks so deep React Router paths (e.g. `/orders`) avoid Nginx `404 Not Found` reloads.
*   **`docker-compose.yml`**: Orchestrates `db`, `backend`, and `frontend` services with active pg_isready health checks, ensuring the backend waits until PostgreSQL is fully online before booting.

### Spin Up Complete Stack
To build and spin up the entire multi-container ecosystem locally in one command:
```bash
docker compose up --build -d
```
*Once booted, access the web client at: **http://localhost:3000**.*

---

## ☁️ Cloud Deployment Configuration

### 1. Deploy database & FastAPI API to Render
Render manages both the database and Web Service.
*   **PostgreSQL**:
    1. Create a **PostgreSQL** database on Render named `invtrack-db`.
    2. Copy the **Internal Database URL** once it is online.
*   **FastAPI Service**:
    1. Create a new **Web Service**, connect your GitHub repository, and choose **Docker** as the environment.
    2. Under **Advanced**, add the environment variables:
       - `DATABASE_URL`: *[Paste the copied PostgreSQL Internal URL]*
       - `PORT`: `8000`
    3. Deploy. Note down the live API URL (e.g., `https://invtrack-backend.onrender.com`).

### 2. Deploy Frontend React SPA to Vercel
Vercel hosts the static static bundle under optimized edge routing.
1. Create a new project on Vercel and import your repository.
2. Select **Vite** as the framework preset, setting the root directory to `./`.
3. Add the environment variable:
   - `VITE_API_URL`: *[Paste your live Render Backend URL (without a trailing slash)]*
4. Click **Deploy**. Note down your live website URL (e.g., `https://invtrack.vercel.app`).

---

## 📋 End-to-End Live Verification Sequence

To test the live pipeline once deployed:
1.  **Catalog**: Go to **Products** -> Click **+ Add Product** (`Wireless Headset`, `HD-PH-009`, `₹1,999`, Qty `15`). Confirm it is logged in the grid catalog.
2.  **Client base**: Go to **Customers** -> Register a new client (`Aarav Sharma`, `aarav@example.com`).
3.  **Place Order (Atomic Stock Check)**:
    - Go to **Orders** -> Click **Create Order**.
    - Select client `Aarav Sharma` and product `Wireless Headset`.
    - Input quantity `5` and click **Place Order**.
4.  **Deduction validation**: Go back to **Products**. Verify that the stock of `Wireless Headset` automatically decreased from **15 to 10**!
5.  **Cancellation restoration**: Go to **Orders** -> Click **Cancel (trash)** on the order. Go back to **Products** and verify that stock restored atomically from **10 back to 15**!
