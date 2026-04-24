# Revhub — Thryve360 Dashboard

A modern, full-featured dashboard for managing reviews, jobs, clients, and business operations. Built with Next.js 15 and React 19.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [License](#license)

---

## Overview

Revhub (Thryve360 Dashboard) is a professional web application that enables businesses to manage jobs, portfolios, clients, leads, invoices, and reviews in one place. It includes embeddable widgets, Google Calendar integration, Google Analytics insights, and AI-assisted content generation.

---

## Features

### Authentication & Access

- **Authentication** — Login, forgot password, reset password
- **Multi-company** — Choose and switch between companies
- **Protected routes** — Admin and auth layouts with token refresh

### Admin Dashboard

- **Jobs** — Create, edit, and manage jobs (grid and map views); send review requests
- **Portfolio** — Leads, clients, and client forms with map integration
- **Invoices** — Invoice management with table and modal workflows
- **Calendar** — Google Calendar integration with FullCalendar (day/week views)
- **Gallery** — Image gallery management
- **Insights** — Dashboard analytics and Google Analytics integration
- **Reviews** — Google Reviews management and attachment to jobs
- **Embed** — API key and embed configuration for widgets
- **Support** — Support/help section
- **Settings** — Company and app settings
- **Profile** — User profile management

### Public & Widgets

- **Widget** — Embeddable job list, map, and contact/lead form
- **Job review** — Public job review submission page
- **Contact** — Contact us and lead capture
- **Legal** — Privacy policy and terms & conditions

### Integrations

- **Google Maps** — Maps, markers, and geocoding across jobs, leads, and widgets
- **Google OAuth** — Calendar and Analytics OAuth flows
- **OpenAI** — AI-powered content generation (e.g. descriptions)

---

## Tech Stack

| Category      | Technology                              |
| ------------- | --------------------------------------- |
| Framework     | Next.js 15 (App Router)                 |
| UI            | React 19, TypeScript 5                  |
| Styling       | Tailwind CSS 4                          |
| Components    | Radix UI, shadcn-style components       |
| Charts        | Chart.js, Recharts                      |
| Calendar      | FullCalendar (daygrid, timegrid)        |
| Maps          | @react-google-maps/api, MarkerClusterer |
| Animations    | Framer Motion                           |
| HTTP          | Axios                                   |
| Notifications | Sonner                                  |
| Code quality  | ESLint, Prettier                        |

---

## Prerequisites

- **Node.js** — `>= 24.0.0` and `< 25` (see `package.json` `engines`)
- **npm**, **yarn**, **pnpm**, or **bun** — any supported package manager

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd thryve360-dashboard-frontend
```

### 2. Install dependencies

```bash
npm install
# or: yarn | pnpm install | bun install
```

### 3. Configure environment

Copy the example environment file and set your values (see [Environment Variables](#environment-variables)):

```bash
cp .env.example .env
```

Edit `.env` with your API URLs, Google credentials, and optional OpenAI key.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for production

```bash
npm run build
npm run start
```

---

## Environment Variables

Create a `.env` file in the project root. **Do not commit real secrets to version control.**

| Variable                                    | Required               | Description                                                                       |
| ------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`                       | Yes                    | Backend API base URL (e.g. `https://your-api.example.com/api`)                    |
| `NEXT_PUBLIC_BASE_URL`                      | Yes                    | Public app URL (e.g. `http://localhost:3000` or production URL)                   |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`           | Yes\*                  | Google Maps JavaScript API key (for maps and widgets)                             |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`              | For Calendar/Analytics | Google OAuth 2.0 client ID                                                        |
| `NEXT_PUBLIC_GOOGLE_CLIENT_SECRET`          | For Calendar/Analytics | Google OAuth 2.0 client secret                                                    |
| `NEXT_PUBLIC_GOOGLE_REDIRECT_URI`           | For Calendar           | OAuth redirect URI for Calendar (e.g. `{BASE_URL}/api/google/callback`)           |
| `NEXT_PUBLIC_GOOGLE_REDIRECT_URI_ANALYTICS` | For Analytics          | OAuth redirect URI for Analytics (e.g. `{BASE_URL}/api/google/callback-analytic`) |
| `NEXT_PUBLIC_OPENAI_API_KEY`                | For AI features        | OpenAI API key for AI-generated content                                           |

\*Required for any page or widget that uses maps.

**Example `.env.example` (do not put real keys in repo):**

```env
NEXT_PUBLIC_API_URL=https://your-backend.example.com/api
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key

# Optional: Google OAuth (Calendar & Analytics)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/callback
NEXT_PUBLIC_GOOGLE_REDIRECT_URI_ANALYTICS=http://localhost:3000/api/google/callback-analytic

# Optional: OpenAI for AI features
NEXT_PUBLIC_OPENAI_API_KEY=
```

---

## Available Scripts

| Command                 | Description                             |
| ----------------------- | --------------------------------------- |
| `npm run dev`           | Start development server with Turbopack |
| `npm run build`         | Build for production                    |
| `npm run start`         | Start production server                 |
| `npm run lint`          | Run ESLint                              |
| `npm run format`        | Format code with Prettier               |
| `npm run format:check`  | Check formatting without writing        |
| `npm run format:staged` | Format only staged files                |

---

## Project Structure

```
├── app/
│   ├── (admin)/          # Dashboard routes (jobs, portfolio, calendar, etc.)
│   ├── (auth)/           # Login, forgot/reset password
│   ├── api/              # API routes (Google OAuth, AI, reviews)
│   ├── widget/           # Embeddable widget pages (jobs, map, contact)
│   ├── job-review/       # Public job review page
│   ├── contact-us/       # Contact page
│   ├── terms-and-conditions/
│   ├── privacy-policy/
│   ├── choose-company/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── header-footers/   # AppHeader, AppFooter, AdminHeader, AdminFooter
│   ├── navbar/
│   ├── sidebar/
│   ├── menus/
│   ├── home-sections/    # Landing sections
│   ├── brand/
│   └── ui/               # Reusable UI (shadcn-style)
├── context/
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

Route groups:

- **`(admin)`** — Authenticated dashboard; uses sidebar + navbar and API token refresh.
- **`(auth)`** — Auth flows with dedicated layout.
- **`/widget/*`** — Embeddable iframe-friendly pages; CSP headers configured in `next.config.ts`.

---

## Deployment

- **Node version** — Use Node `>= 24.0.0` and `< 25` in your hosting environment.
- **Build** — Run `npm run build`; start with `npm run start` or your platform’s start command.
- **Environment** — Set all required and optional env vars in your hosting dashboard; never commit `.env` with real secrets.
- **Vercel** — Compatible with Vercel; set env vars in Project Settings and deploy via Git or CLI.

---

## License

Proprietary. All rights reserved.
