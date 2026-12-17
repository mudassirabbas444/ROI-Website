# ROI Website

ROI Website is a full-stack investment plan and multi-level referral platform (branded "Dreams Life Traders" in the frontend), built with Node.js, Express, MongoDB and React, with investor dashboards, plan purchases with payment proof, withdrawals, team earnings and an admin panel.

## Overview

This monorepo contains two deployable apps:

- `backend/` is an Express REST API backed by MongoDB (Mongoose) with scheduled jobs for earnings.
- `frontend/` is a React single-page app (Create React App, Tailwind CSS) with a member area and an admin area.

Members register (optionally with a referral code), buy an investment plan by uploading payment proof, and earn daily returns once an admin approves the investment. Referrals form a four-level team; upline members earn a share of their team's daily earnings, and ranks with rewards and weekly salaries are awarded based on active team size. Members request withdrawals, which admins approve or reject.

## Features

Members:

- Registration with a referral code, OTP email verification, login, password change, forgot and reset password, Google sign-in
- Investment plans list, plan purchase with payment receipt upload, reinvest, and "my investments" history (statuses `Pending`, `Approved`, `Rejected`)
- Dashboard, earnings history and daily earnings page; earning types are `ROI`, `Direct`, `Level2`, `Level3`, `Level4` and `RankReward`
- Team page with up to four referral levels and referral information
- Withdrawal requests (statuses `Pending`, `Approved`, `Rejected`, `Paid`) with configurable payment accounts and limits
- Support tickets (statuses `Open`, `In Progress`, `Resolved`, `Closed`)
- Profile with avatar upload
- Rank system based on active team members, with a rank reward and optional weekly salary

Admin (users with `isAdmin` set to true):

- Overview and statistics
- Approve or reject investments and withdrawals (an admin receipt can be attached when approving a withdrawal)
- Manage users (view earnings and team, reset password), plans, ranks and payment accounts (Bank, Jazzcash, Easypaisa, Binance, Other)
- Respond to and manage support tickets
- Admin-only test endpoints to trigger the daily ROI and weekly salary jobs

Scheduled jobs (`node-cron`):

- Weekly salary job, scheduled at server start (Mondays at 00:05)
- Daily ROI job (`backend/src/jobs/dailyRoi.js`); its scheduling call is currently commented out in `backend/index.js`

Current frontend behavior: the root route (`/`) renders a countdown page (`FreezePage`) instead of a landing page.

## Tech stack

Backend: Node.js (ES modules), Express 4, Mongoose 8 (MongoDB), JSON Web Tokens, bcrypt and bcryptjs, Multer, Firebase Admin (storage), google-auth-library, Nodemailer, node-cron, Socket.IO, serverless-http.

Frontend: React 19, React Router 7, Tailwind CSS 3, Axios, Framer Motion, React Hook Form, Recharts, React Hot Toast, React Toastify, `@react-oauth/google`, Socket.IO client.

Deployment: Vercel (both apps have a `vercel.json`).

## Project structure

```
backend/
  index.js              Server entry point (Express app, CORS, jobs, local server start)
  vercel.json           Vercel serverless configuration
  scripts/              Database seeding scripts (seedDatabase.js, seedPaymentAccounts.js)
  src/
    config/             Environment configuration
    init/               Database connection and route registration
    global/             Firebase Admin and mailer setup
    jobs/               Daily ROI and weekly salary cron jobs
    mvc/
      routes/           Route definitions per module (member and admin)
      controllers/      Request handlers
      services/         Business logic
      models/           Mongoose models (User, Plan, Investment, Earning, Withdrawal, Rank, PaymentAccount, Support, Settings)
      database/         Data access helpers
      middlewares/      Auth, admin check, Firebase validation, receipt upload
    services/           Email, Firebase, Google auth, uploads, image cleanup, password reset
    utils/              Earnings calculator, rank service, active member check, rank seeding
frontend/
  public/               Static assets and HTML template
  src/
    pages/              Auth, dashboard, investment, withdrawal, team, support, profile and admin pages
    components/         Reusable UI, layout and admin components
    context/            Auth, admin auth, app, socket and theme contexts
    hooks/              Reusable hooks
    services/           API clients for each backend module
    utils/              Currency and general helpers
```

## Prerequisites

- Node.js 18 or newer and npm 9 or newer
- A MongoDB database
- A Firebase project with Storage (for receipt and image uploads)
- A Google OAuth client ID (for Google sign-in)
- An SMTP account (for OTP and password reset emails)

## Setup and installation

```bash
git clone https://github.com/mudassirabbas444/ROI-Website.git
cd ROI-Website

cd backend
cp .env.example .env
npm install

cd ../frontend
cp .env.example .env
npm install
```

### Backend environment variables (`backend/.env`)

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Runtime environment |
| `PORT` | Port for the API server (defaults to 5000) |
| `MONGO_URI` | MongoDB connection string |
| `MONGODB_URI` | Alternate name for the MongoDB connection string |
| `JWT_KEY` | Secret used to sign JSON Web Tokens |
| `JWT_SECRET` | Alternate name for the JWT signing secret |
| `FRONTEND_URL` | Public URL of the frontend |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID used to verify Google sign-in |
| `REACT_APP_GOOGLE_CLIENT_ID` | Fallback Google client ID read by the backend |
| `FIREBASE_SERVICE_ACCOUNT` | Firebase service account credentials as JSON, used by Firebase Admin |
| `FIREBASE_STORAGE_BUCKET` | Firebase Storage bucket for uploaded files |
| `REACT_APP_FIREBASE_STORAGE_BUCKET` | Fallback storage bucket name |
| `STORAGEBUCKET` | Fallback storage bucket name |
| `SMTP_HOST` | SMTP server host |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password |
| `SMTP_FROM` | Sender address for outgoing email |

### Frontend environment variables (`frontend/.env`)

| Variable | Purpose |
| --- | --- |
| `REACT_APP_API_URL` | Base URL of the backend API |
| `REACT_APP_API_TIMEOUT` | API request timeout |
| `REACT_APP_GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `REACT_APP_NAME` | Application name |
| `REACT_APP_VERSION` | Application version |
| `REACT_APP_DESCRIPTION` | Application description |
| `REACT_APP_ENV` | Environment label |

## Running locally

Backend (starts on port 5000 unless `PORT` is set):

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm start
```

Seed the database with sample data (review `backend/scripts/seedDatabase.js` first and make sure it targets the database you intend):

```bash
cd backend
npm run seed
```

Available scripts: backend `npm start`, `npm run dev`, `npm run seed`; frontend `npm start`, `npm run build`, `npm test`.

## Build and deploy

Both apps include a `vercel.json`.

- `backend/vercel.json` builds `index.js` with `@vercel/node` and routes all requests to it. Set the backend environment variables in the Vercel project settings.
- `frontend/vercel.json` builds the Create React App project with `CI=false DISABLE_ESLINT_PLUGIN=true npm run build`, serves the `build` directory, rewrites all routes to `index.html`, caches static assets and sets `X-Content-Type-Options`, `X-Frame-Options` and `X-XSS-Protection` headers.

Create the production frontend bundle locally with:

```bash
cd frontend
npm run build
```

## API overview

Member routes are served under `/api` and admin routes under `/admin`. Most routes require a JWT; admin routes also require an admin user.

| Prefix | Routes |
| --- | --- |
| `/api/auth` | `POST /register`, `POST /login` |
| `/api/users` | Register, login, OTP verify and resend, Google auth, forgot and reset password, profile, update profile, change password, user listing and deletion (admin) |
| `/api` (investments) | `GET /plans`, `POST /invest`, `POST /reinvest`, `GET /my/investments` |
| `/api` (withdrawals) | `POST /withdraw`, `GET /my/withdrawals` |
| `/api` (dashboard) | `GET /dashboard`, `/earnings`, `/team`, `/referral-info`, `/daily-earnings` |
| `/api/support` | Create ticket, `GET /my`, get ticket; admin: list, respond, update status, delete, stats |
| `/api/payment-accounts` | List active payment accounts |
| `/api/upload` | `POST /single`, `POST /multiple`, `DELETE /:fileName` |
| `/admin` | `/investments` (approve, reject), `/withdrawals` (approve, reject), `/overview`, `/seed-ranks`, `/users` (earnings, team, reset password), `/plans`, `/ranks` |
| `/admin/payment-accounts` | List, create, update, delete payment accounts |
| `/api/test` | `POST /test/daily-roi`, `POST /test/weekly-salary` (admin only) |

## License

The backend `package.json` declares the ISC license. No separate license file is included in the repository.
