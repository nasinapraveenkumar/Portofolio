# Dynamic Personal Portfolio & Private Admin Dashboard

A full-stack, MongoDB-backed personal portfolio built with **React + Vite + Tailwind CSS v4** on the frontend and **Node.js + Express.js + MongoDB (Mongoose)** on the backend, preserving the original dark-teal glassmorphic portfolio design while making every section, field, theme setting, and asset dynamically manageable from a private `/admin` dashboard.

---

## Architecture Overview

```
praveen/
├── public/                     # Static initial portfolio assets
├── src/
│   ├── admin/                  # Private Admin Dashboard (/admin)
│   │   ├── components/         # Toast, ConfirmDialog, RichTextEditor, Uploaders, Tag/List inputs
│   │   ├── sections/           # Overview, Hero, About, CollectionManager, Messages, Resume, SEO, Appearance
│   │   ├── AdminAuthContext.jsx
│   │   ├── AdminLayout.jsx
│   │   ├── AdminLoginPage.jsx
│   │   └── AdminPage.jsx
│   ├── components/             # Button, AnimatedBorderButton, RichTextContent
│   ├── layout/                 # Dynamic Navbar & Footer
│   ├── pages/                  # Dynamic PortfolioPage
│   ├── sections/               # Hero, About, Skills, Projects, Experience, Education, Certifications, Achievements, Services, Testimonials, Contact
│   ├── services/api.js         # Fetch client with cookie credentials & asset URL resolver
│   └── utils/                  # iconMap, themeManager (dynamic CSS vars & SEO meta tags)
├── backend/
│   ├── src/
│   │   ├── config/database.js  # MongoDB / Atlas / optional local in-memory connection
│   │   ├── controllers/        # Auth, Public, Admin Dashboard, CRUD factory, Messages, Uploads
│   │   ├── middleware/         # JWT HTTP-only cookie auth, rate limiters, Multer, sanitizer, error handler
│   │   ├── models/             # Admin, Profile, Skill, Project, Experience, Education, Certification, Achievement, Service, Testimonial, SocialLink, Message, SiteSettings, ActivityLog
│   │   ├── routes/             # authRoutes, publicRoutes, adminRoutes
│   │   ├── scripts/            # seedData.js & seed.js (migrates static content + creates initial admin)
│   │   ├── services/           # resourceConfig.js
│   │   ├── utils/              # AppError, asyncHandler, sanitize, fileHelper, activityLogger
│   │   ├── validators/         # express-validator rules
│   │   └── server.js
│   ├── tests/api.test.js       # Automated API, auth, CRUD & upload integration tests
│   ├── uploads/                # Uploaded images & PDFs
│   ├── .env.example
│   └── package.json
├── .env.example
├── vite.config.js              # Includes /api and /uploads dev proxy
└── package.json
```

---

## Local Development Setup

### 1. Prerequisites
- **Node.js** 18+ (tested with Node 25)
- **MongoDB** (local MongoDB Community Server or a **MongoDB Atlas** cluster)
  - *Note:* If you don't have local MongoDB installed, set `USE_IN_MEMORY_DB=true` in `backend/.env` for temporary local evaluation (data resets when the server restarts). For persistent storage, use a local MongoDB URI or MongoDB Atlas URI with `USE_IN_MEMORY_DB=false`.

### 2. Install Dependencies
```bash
# Frontend dependencies
npm install

# Backend dependencies
cd backend
npm install
cd ..
```

### 3. Configure Environment Variables

Create `backend/.env` from `backend/.env.example`:
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
SERVE_FRONTEND=false

MONGODB_URI=mongodb://127.0.0.1:27017/praveen_portfolio
USE_IN_MEMORY_DB=false

JWT_SECRET=replace_with_a_long_random_64_char_secret
JWT_EXPIRES_IN=7d
COOKIE_NAME=portfolio_admin_token

ADMIN_NAME=Praveen Kumar
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD=YourStrongAdminPassword!123

MAX_IMAGE_SIZE_MB=5
MAX_DOC_SIZE_MB=10
```

### 4. Seed Initial Admin & Migrate Static Content
Run the seed script once when connecting to a fresh MongoDB / MongoDB Atlas database:
```bash
npm run seed
```
This creates your single private admin account (from `ADMIN_EMAIL` / `ADMIN_PASSWORD`) and migrates all existing portfolio content (Hero, About, Skills, Projects, Experience, Education, Testimonials, Social Links, Contact Info, and Site Settings) into MongoDB.

### 5. Run Frontend & Backend
Open two terminals:
```bash
# Terminal 1: Start Express API server (http://localhost:5000)
npm run dev:backend

# Terminal 2: Start Vite React dev server (http://localhost:5173)
npm run dev
```
- **Public Portfolio:** `http://localhost:5173/`
- **Private Admin Dashboard:** `http://localhost:5173/admin`

---

## Automated Tests

Run the backend security, authentication, public API, file upload, and full CRUD integration tests:
```bash
npm run test:backend
```

Build the production frontend bundle:
```bash
npm run build
```

---

## Security Features

- **No Public Registration:** Only the seeded admin account can log in. There is no signup/register API.
- **Bcrypt Password Hashing:** Cost factor 12 with `select: false` on `passwordHash`.
- **HTTP-Only Cookie JWT Sessions:** Prevents XSS token theft; supports `SameSite`, `Secure` in production, token expiration, and session invalidation via `tokenVersion` on password change.
- **Rate Limiting:** Dedicated strict rate limiter on `POST /api/auth/login` and `POST /api/public/contact`.
- **Input Sanitization & Validation:** Recursive NoSQL operator stripping (`$` / `.` keys), `express-validator`, and `sanitize-html` for rich-text fields.
- **Upload Protection:** MIME type + extension allowlisting, file size caps, randomized filenames, and automatic disk cleanup when assets are replaced or deleted.

---

## Production Deployment Guide

### Option A: Single-Server Deployment (Render / Railway / VPS)
1. Provision a **MongoDB Atlas** cluster and copy the connection string (`mongodb+srv://...`).
2. Build the frontend:
   ```bash
   npm run build
   ```
3. Set production environment variables on your host:
   - `NODE_ENV=production`
   - `PORT=5000` (or platform-assigned port)
   - `SERVE_FRONTEND=true`
   - `CLIENT_URL=https://your-domain.com`
   - `MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/portfolio`
   - `USE_IN_MEMORY_DB=false`
   - `JWT_SECRET=<64+ char random secret>`
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD`
4. Run `npm --prefix backend run seed` once against the Atlas database.
5. Start the backend with `npm --prefix backend start` (serves `/api`, `/uploads`, and `dist/`).

### Option B: Split Deployment (Vercel/Netlify Frontend + Render/Railway Backend)
1. Deploy `backend/` as a Node web service with `SERVE_FRONTEND=false`, `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL=https://your-frontend.vercel.app`.
2. Deploy the root React app to Vercel or Netlify with environment variable:
   - `VITE_API_BASE_URL=https://your-backend.onrender.com`
3. Ensure both domains use **HTTPS** so cross-site `HttpOnly; Secure; SameSite=None` cookies are accepted by browsers.
4. For persistent uploads on ephemeral cloud hosts (like Render free tier), attach a persistent disk mounted at `backend/uploads` or configure S3/Cloudinary storage.
