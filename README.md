# Aurelia Jewellery — Luxury Jewellery E-Commerce Web Application

Aurelia Jewellery is a full-stack, responsive jewellery e-commerce platform built with **React + Vite** on the frontend, **Django + Django REST Framework** on the backend, and **MongoDB** connected via **Djongo**. It supports customer browsing across **Gold Ornaments**, **Silver Ornaments**, and **Diamond Jewellery**, search/filtering/sorting, persistent cart & wishlist, checkout with stock validation, a clearly labeled simulated test-mode payment workflow, order tracking, and a role-protected Admin Dashboard.

---

## Technology Stack

### Frontend
* **React `18.3.1`** (functional components, JSX, props, `useState`, `useEffect`, `map()`, `filter()`, conditional rendering)
* **Vite `5.4.11`** (dev server + `/api` & `/media` reverse proxy + production bundler)
* **React Router DOM `6.28.0`**
* **HTML5 & CSS3** (custom Cream & Gold luxury design system `#FAF7F2`, `#C6A15B`, `#9A762E`, `#FFFFFF`, `#222222`, `#F1E9DE`)
* **Browser Fetch API** (`frontend/src/services/api.js`)

### Backend & Database
* **Python `3.10.11`** (required for Djongo compatibility)
* **Django `3.2.25`** & **Django REST Framework `3.14.0`**
* **Djongo `1.3.6`**, **PyMongo `3.12.3`**, **sqlparse `0.2.4`**, **dnspython `2.2.1`**
* **MongoDB** (`aurelia_jewellery` database)
* **Pillow `9.5.0`** (safe image upload verification)
* **django-cors-headers `3.14.0`** & **python-dotenv `1.0.1`**

---

## Prerequisites

* **Python `3.10.x`** (Note: Djongo `1.3.6` is incompatible with Python `3.11+` and Django `4.x/5.x`)
* **Node.js `18+`** and **npm** (tested on Node `v22.14.0` and npm `10.8.2`)
* **MongoDB Server** running locally on `localhost:27017` (or a MongoDB Atlas URI)
* **Git**

---

## MongoDB & Djongo Setup

### 1. Start MongoDB
* **Local Windows Installation**: Install MongoDB Community Server as a Windows Service so it listens on `mongodb://localhost:27017/`.
* **MongoDB Atlas (Optional)**: Use a cloud connection string (`mongodb+srv://...`) in `MONGO_URI`.

### 2. Djongo Version Compatibility Notes
Djongo `1.3.6` requires strict dependency pinning, already defined in [`backend/requirements.txt`](backend/requirements.txt):
* `Django==3.2.25`
* `djongo==1.3.6`
* `pymongo==3.12.3`
* `sqlparse==0.2.4`

---

## Backend Installation (Windows PowerShell)

```powershell
cd "d:\juliri shop\backend"

# Create virtual environment using Python 3.10
py -3.10 -m venv venv
.\venv\Scripts\Activate.ps1

# Install pinned dependencies
pip install -r requirements.txt
```

---

## Environment Variable Setup

1. Copy `.env.example` into `backend/.env` (never commit `backend/.env` to Git):
   ```powershell
   Copy-Item "d:\juliri shop\.env.example" "d:\juliri shop\backend\.env"
   ```
2. Edit `backend/.env` and replace placeholder values with your own secure secret key and local demo passwords:
   ```env
   DJANGO_SECRET_KEY=your-long-random-secret-key
   DJANGO_DEBUG=True
   DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
   CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

   DB_ENGINE=djongo
   MONGO_DB_NAME=aurelia_jewellery
   MONGO_URI=mongodb://localhost:27017/

   # Demo credentials used by `python manage.py seed_demo_users`
   DEMO_ADMIN_USERNAME=admin
   DEMO_ADMIN_EMAIL=admin@aureliajewellery.local
   DEMO_ADMIN_PASSWORD=your-strong-admin-password
   DEMO_CUSTOMER_USERNAME=customer
   DEMO_CUSTOMER_EMAIL=customer@aureliajewellery.local
   DEMO_CUSTOMER_PASSWORD=your-strong-customer-password
   ```

3. Apply Django migrations and seed sample categories, products, and demo accounts:
   ```powershell
   cd "d:\juliri shop\backend"
   .\venv\Scripts\Activate.ps1
   python manage.py migrate
   python manage.py seed_data
   python manage.py seed_demo_users
   ```

---

## Frontend Installation (Windows PowerShell)

```powershell
cd "d:\juliri shop\frontend"
npm install
```

---

## Run Instructions

Open **two** PowerShell terminals:

### Terminal 1 — Start Django Backend (`:8000`)
```powershell
cd "d:\juliri shop\backend"
.\venv\Scripts\Activate.ps1
python manage.py runserver
```

### Terminal 2 — Start React + Vite Frontend (`:5173`)
```powershell
cd "d:\juliri shop\frontend"
npm run dev
```

Open **`http://localhost:5173`** in your browser.  
*(Vite proxies `/api/*` and `/media/*` requests automatically to `http://127.0.0.1:8000`.)*

---

## Admin Login Setup & Sample Test Credentials

* **Demo Accounts via `.env`**: Configure `DEMO_ADMIN_*` and `DEMO_CUSTOMER_*` in `backend/.env`, then run `python manage.py seed_demo_users`.
* **Or create a custom Django admin anytime**:
  ```powershell
  python manage.py createsuperuser
  ```
* **Where to log in**:
  * Customer & Admin Web Portal: `http://localhost:5173/login` (Admin users see the **Admin** link leading to `/admin`)
  * Secondary Django Admin UI: `http://127.0.0.1:8000/admin/`

*(No real passwords are stored in source control; check your local `backend/.env` file for your active credentials.)*

---

## API Overview

### Public & Health
* `GET /` — API root summary
* `GET /api/health/` — Database connectivity check
* `GET /api/categories/` — Main categories with nested subcategories (`?main_only=false` for flat list)
* `GET /api/categories/<slug_or_id>/` — Category detail + products
* `GET /api/products/` — Search, filter (`metal`, `category`, `featured`, `new_arrival`, `best_seller`), and sort (`newest`, `price_asc`, `price_desc`)
* `GET /api/products/<slug_or_id>/` — Single product details + gallery images

### Authentication (`Authorization: Token <key>`)
* `POST /api/auth/register/` — Register customer (hashed PBKDF2 password)
* `POST /api/auth/login/` — Login by username or email
* `POST /api/auth/logout/` — Revoke active token
* `GET / PUT / PATCH /api/auth/me/` — View or update customer profile

### Customer Cart, Wishlist, Orders & Test Payment (`IsAuthenticated`)
* `GET /api/cart/`, `POST /api/cart/add/`, `PATCH / DELETE /api/cart/items/<item_id>/`
* `GET /api/wishlist/`, `POST /api/wishlist/add/`, `DELETE /api/wishlist/<product_id>/`
* `GET / POST /api/orders/`, `GET /api/orders/<order_number>/`
* `POST /api/orders/<order_number>/pay/` — Simulated Test-Mode Payment (`success` → `Paid`/`Confirmed`, `failed` → `Failed`)

### Admin Endpoints (`IsAdminStaff`)
* `GET /api/admin/stats/` — Dashboard totals, segment sales breakdown, low-stock items, recent orders
* `GET / POST /api/admin/products/`, `PATCH / DELETE /api/admin/products/<product_id>/`
* `GET / POST /api/admin/categories/`, `PATCH / DELETE /api/admin/categories/<category_id>/`
* `GET /api/admin/orders/`, `PATCH /api/admin/orders/<order_number>/status/`
* `GET /api/admin/customers/`

---

## Simulated Payment Notice

Because live payment gateway credentials (such as Razorpay test API keys) are not bundled in this repository, Aurelia Jewellery provides a **clearly labeled Simulated Payment Gateway (Test Mode)** on Checkout and Order Details. It simulates `Paid` and `Failed` outcomes, stores `Payment` records and generated test transaction IDs (`SIM-TXN-...` / `SIM-FAIL-...`) in MongoDB, and never charges real money.

---

## Testing Instructions & Automated Test Report

### Run Backend Automated Tests
```powershell
cd "d:\juliri shop\backend"
.\venv\Scripts\Activate.ps1
python manage.py check
python manage.py test store -v 2
```

### Build Frontend Production Bundle
```powershell
cd "d:\juliri shop\frontend"
npm run build
```

### Verified Test Summary
* `python manage.py check`: `System check identified no issues (0 silenced).`
* `python manage.py test store -v 2`: Passed `4` end-to-end test suites against MongoDB (`test_aurelia_jewellery`) covering catalog search/filters/sorting, registration/login/logout, stock limits, cart/wishlist, checkout, simulated Paid/Failed payments, admin RBAC (`403`), and validated admin image upload/delete.
* `npm run build`: Passed (`59` modules transformed cleanly).
* Live Vite proxy verification: Confirmed HTTP `200` on `/api/health/`, `/api/categories/`, `/api/products/`, all `12` `/media/products/*.jpg` images, `/images/hero-banner.jpg`, customer order + simulated payment flow, and admin order status update.

---

## Project Screenshots

Add screenshots of your running application in `docs/screenshots/` before submission if desired:
* **Homepage & Luxury Hero Banner** (`http://localhost:5173/`)
* **Gold / Silver / Diamond Catalog & Filters** (`http://localhost:5173/products`)
* **Product Details & Multi-Image Gallery** (`http://localhost:5173/products/diamond-engagement-ring`)
* **Shopping Cart & Simulated Test Checkout** (`http://localhost:5173/cart`, `/checkout`)
* **Admin Dashboard & Inventory Management** (`http://localhost:5173/admin`, `/admin/products`)
