# DreamPlan 2027

DreamPlan 2027 is a personal productivity and self-growth web application that brings planning, goals, habits, finances, journaling, notes, and visual inspiration into one organized workspace.

**Live application:** [DreamPlan](https://dreamplan-2027-frontend.vercel.app)

## Why DreamPlan 2027?

DreamPlan 2027 helps users move from a collection of intentions to a clear daily routine. It combines a dashboard overview with dedicated tools for:

- Planning daily schedules
- Managing to-do items by date and priority
- Tracking upcoming events
- Building habits and viewing streaks
- Recording monthly income, expenses, and budgets
- Writing dated journal entries
- Saving quick notes
- Building a vision board with uploaded images
- Personalizing themes, date formats, week starts, and calendar views

The application is designed as a private, account-based workspace. Protected pages require an authenticated JWT session, and user data is stored separately in the database.

### Home and authentication

<!-- Replace the src values with paths such as docs/screenshots/home.png -->

![Home page](./docs/screenshots/homepage.png)

![Login](./docs/screenshots/login.png)
![Signup](./docs/screenshots/signup.png)

### Dashboard

![Dashboard](./docs/screenshots/dashboard.png)

### Productivity tools

| Planner                                    | To-do list                                |
| ------------------------------------------ | ----------------------------------------- |
| ![Planner](./docs/screenshots/planner.png) | ![To-do](./docs/screenshots/todolist.png) |

| Habit tracker                                 | Budget                                   |
| --------------------------------------------- | ---------------------------------------- |
| ![Habit](./docs/screenshots/habittracker.png) | ![Budget](./docs/screenshots/budget.png) |

### Personal space

| Journal                                    | Quick notes                                       | Vision board                                        |
| ------------------------------------------ | ------------------------------------------------- | --------------------------------------------------- |
| ![Journal](./docs/screenshots/journal.png) | ![Quick notes](./docs/screenshots/quicknotes.png) | ![Vision board](./docs/screenshots/visionboard.png) |

## Features

### Account and profile

- User signup and login
- Password hashing and JWT authentication
- Seven-day access token lifetime
- Protected frontend routes
- Automatic logout when a token is invalid or expired
- Profile name, email, and photo management
- Profile photos stored through Cloudinary
- Forgot-password flow using a hashed, expiring OTP
- OTP resend cooldown and limited verification attempts
- Password changes and email updates

### Dashboard

- Personalized welcome and daily greeting
- Today's task count and completion progress
- Today's priority list
- Monthly calendar
- Upcoming events
- Daily inspiration
- Quick-notes preview
- Cached dashboard data with visibility and refresh updates

### Planning and productivity

- Create, update, complete, and delete dated tasks
- Assign task priorities and notes
- Filter the to-do view by month
- Create and maintain daily planner entries
- Create, update, and delete events
- Review upcoming events on the dashboard

### Habits

- Create and manage habits
- Mark habits complete for specific dates
- View monthly habit history
- Track habit streaks
- Keep daily completion logs unique per habit and date

### Budget

- Set a monthly budget limit
- Record income and expense transactions
- Categorize and describe transactions
- Update and delete transactions
- View budget summaries for the selected month

### Journal and notes

- Create, edit, and delete journal entries
- Organize journal entries by date
- Save quick notes with titles and content
- Filter quick notes and journal entries by month

### Vision board

- Create vision cards with a title and description
- Upload an image for each vision
- Store vision images in Cloudinary
- Delete visions and remove associated image resources

### Personal settings

- Lavender, lilac, and dark themes
- Multiple date display formats
- Monday or Sunday week start
- Monthly or weekly calendar preference
- Settings persisted per user

## How It Works

```mermaid
flowchart LR
    Browser[React + Vite Browser App] -->|Axios and Bearer JWT| API[FastAPI REST API]
    API -->|SQLAlchemy| Database[(PostgreSQL)]
    API -->|Profile and vision images| Cloudinary[Cloudinary]
    API -->|Password reset OTP| SMTP[Gmail SMTP]
```

### Frontend

The frontend is a React single-page application built with Vite. React Router provides public and protected routes, while the shared Axios client:

1. Selects the local backend on localhost and the deployed backend on hosted domains.
2. Reads the login token from `localStorage`.
3. Sends the token in the `Authorization: Bearer <token>` header.
4. Clears cached authentication data and redirects to login after an invalid-session response.

The application caches frequently accessed data in the browser and refreshes it when needed. Protected routes use the saved token as their access check, and the backend independently validates the token for every protected API request.

### Backend

The backend is a FastAPI REST application that exposes separate routers for authentication and each major feature. SQLAlchemy models define relational tables for users, to-do items, events, daily plans, budgets, transactions, journal entries, habits, habit logs, notes, visions, settings, daily inspiration, and password-reset OTP records.

The backend also provides health and database-check endpoints:

- `/` - API welcome message
- `/health` - backend health status
- `/test-db` - database connectivity check
- `/docs` - Swagger API documentation

### Authentication flow

1. A user signs up with a name, email, and password.
2. The password is hashed before it is stored.
3. Login returns a JWT access token and basic user information.
4. The frontend stores the token and user details in `localStorage`.
5. Protected API routes decode the JWT and resolve the current user.
6. Logout removes the local session and cached data.

For password recovery, the backend sends a six-digit OTP by SMTP, stores only its hash, expires it after five minutes, limits incorrect attempts, and prevents immediate OTP resend requests.

## Technology Stack

### Frontend

- React 19
- Vite 8
- React Router
- Axios
- Lucide React icons
- Custom responsive CSS

### Backend

- Python
- FastAPI
- SQLAlchemy
- PostgreSQL with the Psycopg driver
- PyJWT
- Pwdlib password hashing
- Pydantic
- Cloudinary Python SDK
- SMTP email delivery
- Uvicorn

### Deployment

- Frontend: Vercel
- Backend: Vercel
- Database: PostgreSQL
- Image storage: Cloudinary

## Project Structure

```text
DreamPlan-2027/
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── assets/
│       ├── component-styling/
│       ├── components/
│       ├── hooks/
│       ├── page-styling/
│       ├── pages/
│       └── utils/
├── backend/
│   ├── src/
│   │   ├── auth/
│   │   ├── database/
│   │   ├── email/
│   │   └── routes/
│   ├── main.py
│   ├── security.py
│   └── requirements.txt
└── README.md
```

## Local Setup

### Prerequisites

- Node.js and npm
- Python 3.10 or newer
- A PostgreSQL database
- Optional: Cloudinary account and SMTP email credentials

### 1. Clone the repository

```bash
git clone https://github.com/Jameelaaaa/dreamplan-2027.git
cd dreamplan-2027
```

### 2. Configure the backend

Create `backend/.env`:

```env
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<database>
SECRET_KEY=<a-long-random-secret-key>

CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<api-key>
CLOUDINARY_API_SECRET=<api-secret>

SMTP_EMAIL=<sender-email>
SMTP_APP_PASSWORD=<smtp-app-password>
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
```

Install dependencies and start the API:

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS/Linux
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload
```

The backend runs at `http://localhost:8000` by default.

### 3. Configure and start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` by default.

The Axios client automatically uses `http://localhost:8000` when the page hostname is `localhost` or `127.0.0.1`. It uses the deployed backend URL when hosted elsewhere.

### Environment variable summary

| Variable                | Required                       | Purpose                                 |
| ----------------------- | ------------------------------ | --------------------------------------- |
| `DATABASE_URL`          | Yes                            | PostgreSQL connection string            |
| `SECRET_KEY`            | Yes                            | JWT signing key                         |
| `CLOUDINARY_CLOUD_NAME` | For profile and vision uploads | Cloudinary account name                 |
| `CLOUDINARY_API_KEY`    | For profile and vision uploads | Cloudinary API key                      |
| `CLOUDINARY_API_SECRET` | For profile and vision uploads | Cloudinary API secret                   |
| `SMTP_EMAIL`            | For password reset             | Email sender account                    |
| `SMTP_APP_PASSWORD`     | For password reset             | SMTP application password               |
| `SMTP_HOST`             | Optional                       | SMTP host; defaults to `smtp.gmail.com` |
| `SMTP_PORT`             | Optional                       | SMTP port; defaults to `587`            |

## Available Commands

### Frontend

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

### Backend

```bash
uvicorn main:app --reload
uvicorn main:app --host 0.0.0.0 --port 8000
```

## Deployment

The project is deployed as separate frontend and backend applications:

- **Web application:** [https://dreamplan-2027-frontend.vercel.app](https://dreamplan-2027-frontend.vercel.app)
- **Backend API:** [https://dreamplan-2027-backend.vercel.app](https://dreamplan-2027-backend.vercel.app)
- **API documentation:** [https://dreamplan-2027-backend.vercel.app/docs](https://dreamplan-2027-backend.vercel.app/docs)

For Vercel deployment, configure the backend environment variables in the backend project and the database, Cloudinary, and SMTP services before testing authentication and uploads.
