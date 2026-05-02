# ⚡ FormForge AI

> Create beautiful, AI-powered forms from a simple text prompt. Build, publish, and track responses — all in one place.

![FormForge AI](https://img.shields.io/badge/FormForge-AI%20Powered-4973ff?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47a248?style=for-the-badge&logo=mongodb)

---

## Features

- **AI Form Generation** — Describe your form in plain English or enter comma-separated field names. The AI generates a complete schema with question types, validation, and options.
- **Visual Builder** — Edit every question, switch types, add options, set validation rules, and choose from 8 built-in themes.
- **Live Preview** — See exactly what respondents will see as you build.
- **Publish & Share** — Publish with a unique shareable link. One question at a time, Typeform-style.
- **Response Dashboard** — View submissions, response counts, and activity for each form.
- **Dark Mode** — Full light/dark theme support.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router v6, Vite |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| AI | Groq API (llama-3.1-8b-instant) with deterministic fallback |
| Auth | JWT (jsonwebtoken), bcryptjs |

---

## Project Structure

```
typeform-clone/
├── client/               # React frontend (Vite)
│   └── src/
│       ├── components/   # FormLivePreview, QuestionEditor
│       ├── contexts/     # AuthContext, ThemeContext
│       ├── lib/          # api.js (fetch wrapper)
│       └── pages/        # AuthPage, BuilderPage, DashboardPage, PublicFormPage
├── server/               # Express backend
│   └── src/
│       ├── config/       # MongoDB connection
│       ├── controllers/  # authController, formController
│       ├── middleware/   # JWT auth middleware
│       ├── models/       # User, Form, Response
│       ├── routes/       # authRoutes, formRoutes
│       ├── services/     # aiService (Groq integration)
│       └── utils/        # formTemplates (fallback generation)
└── package.json          # Root workspace config
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Groq API key (optional — has a deterministic fallback)

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/typeform-clone.git
cd typeform-clone
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure environment variables

Create `server/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/typeform-clone
JWT_SECRET=your-random-secret-here
GROQ_API_KEY=gsk_your_groq_api_key_here   # optional
PORT=5000
CLIENT_URL=http://localhost:5173
```

Create `client/.env` (optional):

```env
VITE_API_BASE_URL=        # leave empty to use Vite proxy
```

### 4. Run in development

```bash
# From the root — starts both client and server
npm run dev
```

Or separately:

```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm run dev
```

Frontend runs at `http://localhost:5173`, backend at `http://localhost:5000`.

---

## Environment Variables

### Server (`server/.env`)

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for signing JWT tokens |
| `GROQ_API_KEY` | No | Groq API key for AI generation |
| `PORT` | No | Server port (default: `5000`) |
| `CLIENT_URL` | No | Frontend URL for CORS (default: `http://localhost:5173`) |

### Client (`client/.env`)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE_URL` | No | Backend API URL (uses Vite proxy if empty) |
| `VITE_DEBUG_AI` | No | Set to `true` to log AI requests |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Forms (protected)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/forms` | List user's forms |
| POST | `/api/forms/generate` | Generate form from prompt |
| GET | `/api/forms/:id` | Get a form |
| PUT | `/api/forms/:id` | Update a form |
| GET | `/api/forms/:id/dashboard` | Get responses dashboard |

### Public
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/public/forms/:slug` | Get published form |
| POST | `/api/public/forms/:slug/responses` | Submit a response |

---

## Supported Question Types

`short_text` · `long_text` · `number` · `email` · `phone` · `url` · `date` · `select` · `radio` · `checkbox`

---

## AI Generation

FormForge uses a three-tier fallback strategy:

1. **Field list mode** — If input looks like `Name, Email, Phone`, parses directly with smart type inference.
2. **Prompt parsing** — Regex-based extraction for natural language like "create a form with name and email".
3. **Groq AI** — Calls `llama-3.1-8b-instant` for complex prompts. Falls back gracefully if no API key is set.

---

## License

MIT
