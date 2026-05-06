# ExpenseAI – Smart Expense Tracker

A full-stack expense tracking application with AI-powered category detection, built with TanStack Start and deployed on Netlify.

## Features

- **User Authentication** — Sign up and sign in with secure password hashing (bcrypt) and JWT sessions
- **AI Category Detection** — Real-time category suggestions as you type, powered by a keyword-based NLP classifier
- **Expense Management** — Add, edit, and delete expenses with full CRUD operations
- **Analytics Dashboard** — Bar chart (monthly spending) and doughnut chart (by category) with summary cards
- **Search & Filter** — Filter by keyword and category across all expenses
- **Dark / Light Mode** — Toggle via the sidebar, persisted in localStorage
- **Responsive Design** — Glassmorphism-inspired UI with a collapsible mobile sidebar

## AI Category Detection

The classifier maps free-text descriptions to six categories using a weighted keyword-matching algorithm:

| Category      | Examples                                   |
|---------------|--------------------------------------------|
| 🍕 Food        | Pizza, Starbucks, grocery store            |
| ✈️ Travel      | Uber, flight ticket, parking, petrol       |
| ⚡ Bills        | Electric bill, Netflix, rent, internet     |
| 🛍️ Shopping    | Amazon order, Walmart, clothing store      |
| 🎮 Entertainment | Movie tickets, gym, concert, spa         |
| 📌 Others      | Anything not matched                       |

The AI suggestion appears instantly while typing and pre-selects the category. Users can always override it manually.

## Tech Stack

| Layer      | Technology                                   |
|------------|----------------------------------------------|
| Framework  | TanStack Start (React 19, TanStack Router v1) |
| Build      | Vite 7                                        |
| Styling    | Tailwind CSS 4                                |
| Charts     | Chart.js + react-chartjs-2                   |
| Database   | Netlify Database (Postgres via Drizzle ORM)  |
| Auth       | bcryptjs (hashing) + jose (JWT)              |
| Deployment | Netlify                                       |

## Local Development

### Prerequisites

- Node.js 18+
- Netlify CLI (`npm install -g netlify-cli`)
- A Netlify account with the project linked (`netlify link`)

### Setup

```bash
# Install dependencies
npm install

# Start local dev server (includes DB emulation)
netlify dev
```

The app is available at `http://localhost:8888`.

### Environment Variables

| Variable     | Description                          | Default                          |
|--------------|--------------------------------------|----------------------------------|
| `JWT_SECRET` | Secret key for signing JWTs          | Dev fallback (change in prod!)   |

Set in Netlify dashboard → Site settings → Environment variables.

## Project Structure

```
src/
├── components/
│   ├── AppLayout.tsx      # Layout shell with sidebar + mobile nav
│   ├── Sidebar.tsx        # Navigation sidebar
│   └── CategoryBadge.tsx  # Coloured category pill
├── lib/
│   ├── ai-classifier.ts   # Keyword-based NLP classifier
│   └── auth-store.ts      # TanStack Store auth state
├── routes/
│   ├── __root.tsx         # HTML shell
│   ├── index.tsx          # Redirects to /dashboard
│   ├── login.tsx          # Sign-in page
│   ├── register.tsx       # Sign-up page
│   ├── dashboard.tsx      # Analytics overview
│   └── expenses/
│       ├── index.tsx      # Expense list + search/filter
│       ├── new.tsx        # Add expense form
│       └── $id.tsx        # Edit expense form
├── server/
│   ├── auth.functions.ts      # Register / login server functions
│   └── expenses.functions.ts  # CRUD + analytics server functions
db/
├── schema.ts      # Drizzle ORM schema (users + expenses)
└── index.ts       # Drizzle client
netlify/database/migrations/   # Auto-generated SQL migrations
```
