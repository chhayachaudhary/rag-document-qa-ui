# RAG Document Q&A — Frontend

> The frontend for the RAG Document Q&A system. Built with React and Vite, this app allows users to register, log in, upload PDF documents and ask AI-powered questions about them.

🔗 **Backend Repository:** [rag-document-qa](https://github.com/chhayachaudhary/rag-document-qa)  
🚀 **Live App:** [https://rag-document-qa-ui.vercel.app](https://rag-document-qa-ui.vercel.app)

---

## What is this project?

This is the frontend of a full-stack AI application where users can:
- Register and log in securely
- Upload PDF documents to the backend
- Ask natural language questions about those documents
- Read AI-generated answers powered by a RAG pipeline

This frontend follows a **decoupled architecture** — it is completely independent of the backend. It communicates with the backend via REST API calls. The backend lives in a separate repository.

---

## Architecture Overview

```
User opens the app
      ↓
Register / Login → JWT token stored in localStorage
      ↓
Upload PDF → sent to backend API → processed and stored in vector DB
      ↓
Ask a question → sent to backend API with JWT token
      ↓
Backend retrieves relevant chunks + queries LLM
      ↓
Answer displayed to user
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite |
| Routing | React Router DOM v7 |
| HTTP Client | Axios |
| Styling | Tailwind CSS v4 |
| Deployment | Vercel |

---

## Project Structure

```
RAG-Document-QA-UI/
├── src/
│   ├── api/
│   │   └── index.js        # All API calls (register, login, upload, ask)
│   ├── pages/
│   │   ├── Login.jsx        # Login page
│   │   ├── Register.jsx     # Register page
│   │   ├── Upload.jsx       # PDF upload page
│   │   └── Ask.jsx          # Q&A chat page
│   ├── App.jsx              # Routes and auth guard
│   └── main.jsx             # React entry point
├── public/
├── vercel.json              # Vercel routing config for React Router
├── vite.config.js
└── package.json
```

---

## Authentication — How it works

1. User registers with email and password via `/auth/register`
2. User logs in via `/auth/login` — backend returns a JWT token
3. Token is stored in `localStorage`
4. Every API request automatically attaches the token in the `Authorization: Bearer <token>` header via an Axios interceptor
5. Protected routes (like `/chat`) check for the token — if missing, user is redirected to `/login`
6. On logout, token is removed from `localStorage`

---

## Pages

| Route | Page | Description |
|---|---|---|
| `/login` | Login | Email + password login form |
| `/register` | Register | New user registration form |
| `/chat` | Ask | Upload PDF and ask questions (protected) |

---

## API Integration

All API calls are centralized in `src/api/index.js` using Axios.  
The base URL is set via environment variable `VITE_API_URL` so it works both locally and in production.

```js
const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000',
})
```

---

## Environment Variables

Create a `.env` file in the root:

```
VITE_API_URL=http://127.0.0.1:8000
```

For production on Vercel, set:
```
VITE_API_URL=https://rag-document-qa-production-b719.up.railway.app
```

---

## Local Setup

```bash
# Clone the repo
git clone https://github.com/chhayachaudhary/rag-document-qa-ui.git
cd rag-document-qa-ui

# Install dependencies
npm install

# Add your .env file (see above)

# Start the dev server
npm run dev
```

App will be running at `http://localhost:5173`

> Make sure the backend is also running locally at `http://localhost:8000`

---

## Deployment

This frontend is deployed on **Vercel**.  
`vercel.json` is configured to redirect all routes to `index.html` so React Router works correctly on page refresh.

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## Related

- ⚙️ Backend: [rag-document-qa](https://github.com/chhayachaudhary/rag-document-qa)
