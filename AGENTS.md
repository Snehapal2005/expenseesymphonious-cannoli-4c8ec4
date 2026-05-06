# AGENTS.md

## Project Overview

ExpenseAI is a full-stack expense tracker with AI-powered category detection. Built on TanStack Start and deployed to Netlify. Uses Netlify Database (Postgres) for persistence and server functions for all backend logic.

## Tech Stack

| Layer      | Technology                                  |
|------------|---------------------------------------------|
| Framework  | TanStack Start (React 19, TanStack Router)  |
| Build      | Vite 7                                      |
| Styling    | Tailwind CSS 4 (class-based dark mode)      |
| Charts     | Chart.js + react-chartjs-2                  |
| Database   | Netlify Database → Drizzle ORM (beta)       |
| Auth       | bcryptjs + jose (JWT, 30-day expiry)        |
| State      | TanStack Store (auth) + React local state   |

## Directory Structure

```
db/
  schema.ts          # Source of truth for DB tables
  index.ts           # Drizzle client (drizzle-orm/netlify-db)
netlify/database/migrations/  # Auto-generated migrations (never edit)
src/
  components/
    AppLayout.tsx    # Layout wrapper: sidebar + mobile nav + dark mode toggle
    Sidebar.tsx      # Left nav: links, logout, dark mode
    CategoryBadge.tsx # Coloured pill with emoji for expense categories
  lib/
    ai-classifier.ts # Keyword NLP: detectCategory(), CATEGORIES, CATEGORY_META
    auth-store.ts    # TanStack Store for JWT + user; helpers: setAuth, clearAuth, getToken
  routes/
    __root.tsx       # HTML shell only
    index.tsx        # Redirects / to /dashboard
    login.tsx        # Login form
    register.tsx     # Register form
    dashboard.tsx    # Overview with charts
    expenses/
      index.tsx      # Expense list + search/filter
      new.tsx        # Add expense form
      $id.tsx        # Edit expense form
  server/
    auth.functions.ts      # registerUser, loginUser server functions
    expenses.functions.ts  # CRUD + analytics server functions
drizzle.config.ts    # Migration output: netlify/database/migrations
```

## Authentication
- Passwords hashed with bcryptjs (cost 10)
- JWT signed with HS256 via jose (edge-compatible)
- Token in localStorage (et_token), user JSON in localStorage (et_user)
- Every server function requiring auth takes token: string input and calls requireAuth(token)

## AI Category Detection
- Client-side detectCategory() runs synchronously for real-time feedback
- Keyword weighted by length (longer match = higher score)
- Categories: Food, Travel, Bills, Shopping, Entertainment, Others
- Users can always override the AI suggestion

## Dark Mode
- Class-based: .dark on html element
- @custom-variant dark in styles.css
- Toggled in AppLayout.tsx, persisted to localStorage

## Schema
- users: id, username, email, password_hash, created_at
- expenses: id, user_id, description, amount, category, date, notes, created_at, updated_at
- After schema changes: run npx drizzle-kit generate

## Conventions
- TypeScript strict mode
- Server functions in src/server/*.functions.ts with createServerFn + Zod validation
- DB never imported in client code
- Tailwind utilities for all styling
