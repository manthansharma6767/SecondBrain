# Second Brain

Second Brain is a full-stack personal knowledge hub. Save tweets, videos, documents, images, audio, and useful links in one place, organize them with tags, and share your entire brain with a link that others can import into their own collection.

The repository contains a React + TypeScript frontend and an Express + MongoDB backend.

## Features

- **Accounts** — sign up and sign in with username + password; passwords are hashed with bcrypt and JWT sessions expire after 7 days.
- **Dashboard** — responsive sidebar navigation with category views (Tweets, Videos, Documents, Links, Tags), a tag cloud with counts and click-to-filter, loading skeletons, empty states, and a mobile drawer.
- **Content cards** — type-aware icons, title links, copy-link action, per-item delete, optional notes, tags, "Added on" date, YouTube thumbnails, X/Twitter embeds, image previews, and audio/video players.
- **Add content** — modal form with title, link, auto-detected type (Note/Article/Link, Video, Image, Audio), optional notes, and optional comma-separated tags.
- **Share your brain** — "Share Brain" modal that creates (or reuses) a share link with a copy-to-clipboard flow.
- **Shared brains** — public `/brain/:shareLink` page showing the owner's items; signed-in visitors can import the collection into their own brain (duplicate links are skipped).
- **Account controls** — sidebar footer shows the signed-in username, Sign out, and Delete all content with confirmation.
- **Session handling** — expired or invalid tokens clear the stored token and redirect to sign in.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7
- **Backend:** Node.js, Express 5, TypeScript, Zod, Mongoose / MongoDB, bcrypt, JSON Web Tokens, dotenv

## Project Structure

```text
SecondBrain/
├── Backend/                     # Express + TypeScript API
│   ├── src/
│   │   ├── index.ts             # Server, middleware, and API routes
│   │   ├── db.ts                # MongoDB connection and schemas
│   │   └── middleware.ts        # JWT `userMiddleware`
│   ├── .env                     # Local environment variables (not committed)
│   ├── package.json
│   └── tsconfig.json
├── frontend/                    # React + Vite client
│   ├── src/
│   │   ├── api.ts               # Typed API client (ApiError, endpoints)
│   │   ├── cards/Card.tsx       # Content card renderer
│   │   ├── components/
│   │   │   ├── DashBoard.tsx    # Dashboard shell and state
│   │   │   └── ui/              # Sidebar, Button, Input, modals
│   │   ├── icons/               # SVG icon components
│   │   ├── lib/content.ts       # Category/tag/date/type-detection helpers
│   │   └── pages/               # SignIn, SignUp, AuthLayout, SharedBrain
│   ├── public/
│   ├── index.html
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js 22 LTS recommended (minimum 20.19; Vite 8 requires 20.19+ or 22.12+)
- npm
- A MongoDB database (local or MongoDB Atlas)

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd SecondBrain
```

### 2. Set up and run the backend

```bash
cd Backend
npm install
```

Create `Backend/.env`:

```env
PORT=3000
DATABASE_URL=mongodb://localhost:27017/second-brain
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173
# Optional: only needed when local DNS cannot resolve MongoDB Atlas SRV records
# DNS_SERVERS=8.8.8.8,1.1.1.1
```

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | HTTP port for the API. Defaults to `3000`. |
| `DATABASE_URL` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify authentication tokens. Use a long random value. Service startup fails if it is missing. |
| `FRONTEND_URL` | No | Allowed CORS origin for the frontend, without a trailing slash. Defaults to `http://localhost:5173`. Required when `NODE_ENV=production`. |
| `DNS_SERVERS` | No | Comma-separated DNS servers for MongoDB SRV lookups. Leave unset on cloud hosts; set `8.8.8.8,1.1.1.1` locally only if SRV resolution fails. |

Run the API in watch-free development mode (build + start):

```bash
npm run dev
```

Or build and start separately:

```bash
npm run build
npm start
```

The API listens on `http://localhost:3000` by default.

### 3. Set up and run the frontend

Open a new terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server starts at `http://localhost:5173`. Open that URL, create an account on the Sign up page, and start adding content.

Optionally, point the frontend at a different API URL by creating `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

`VITE_API_URL` defaults to `http://localhost:3000` when unset.

## Deployment

Deploy the backend to a Node host such as Render and the frontend to Vercel.

### Backend (Render)

- Root directory: `Backend`
- Build command: `npm ci --include=dev && npm run build`
- Start command: `npm start`
- Health check path: `/health`
- Node version: set `NODE_VERSION=22`
- Environment variables: `DATABASE_URL`, `JWT_SECRET` (long random value), and `FRONTEND_URL` (exact frontend origin, no trailing slash)
- In MongoDB Atlas, allow network connections from Render.
- Do not set `DNS_SERVERS` on Render; it is only for local environments where SRV lookups fail.

### Frontend (Vercel)

- Root directory: `frontend`
- Framework preset: Vite; build command `npm run build`; output directory `dist`
- Environment variable: `VITE_API_URL` (public HTTPS backend URL without a trailing slash)
- `frontend/vercel.json` rewrites client-side routes to `/index.html` so deep links such as `/signin` and `/brain/:shareLink` work on refresh.

After the frontend is deployed, set the backend's `FRONTEND_URL` to the final Vercel production origin and redeploy the backend. Redeploy the frontend whenever `VITE_API_URL` changes because Vite inlines it at build time. Never commit `.env` files.

## Content Organization

The backend stores a `type` of `image`, `video`, `article`, or `audio`. The frontend derives dashboard categories from the link and type:

| Sidebar view | Matches |
| --- | --- |
| Tweets | `x.com` / `twitter.com` links with `/status/<id>` |
| Videos | `type: "video"` or YouTube links (`youtube.com/watch`, `/shorts/`, `/embed/`, `/live/`, `youtu.be`) |
| Documents | Google Docs (`docs.google.com`), Google Drive (`drive.google.com`), and Notion (`notion.so`, `notion.site`) |
| Links | Everything else (articles, images, audio, and other links) |
| Tags | All content grouped by tag with counts; select a tag to filter |

When adding content, the type is auto-detected from the link (YouTube → video, image URL/data → image, audio URL/data → audio, otherwise article) and can be changed manually in the form.

Notes are stored in the backend as `description` (up to 1000 characters). Tags are comma-separated in the UI, stripped of leading `#`, lowercased, deduplicated, limited to 10 tags per item, and each tag must be 2–30 characters.

## Frontend Routes

| Route | Description |
| --- | --- |
| `/` | Dashboard ("All Notes"). Requires a token in `localStorage`; otherwise redirects to `/signin`. |
| `/signin` | Sign in form; redirects to `/` if already authenticated. |
| `/signup` | Create account; redirects to `/signin` with a success notice. |
| `/brain/:shareLink` | Public shared brain page. Importing requires signing in; signed-out visitors see "Sign in to import". |

## API Reference

All request and response bodies are JSON. Protected routes require the JWT in a `token` request header:

```http
token: <jwt>
```

CORS allows the origin configured in `FRONTEND_URL`, the `Content-Type` and `token` headers, and the `GET`, `POST`, `DELETE`, and `OPTIONS` methods.

### Health check

```http
GET /health
```

- `200` → `{ "status": "ok", "database": "connected" }`
- `503` → `{ "status": "unavailable", "database": "disconnected" }`

### Authentication

#### Sign up

```http
POST /api/signup
```

```json
{
  "username": "alice",
  "password": "secret123"
}
```

- Username: 3–10 characters (must be unique)
- Password: 3–20 characters
- `201` → `{ "message": "User signed up successfully" }`
- `400` → invalid input
- `409` → `{ "message": "Username is already taken" }`

#### Sign in

```http
POST /api/signin
```

```json
{
  "username": "alice",
  "password": "secret123"
}
```

- `200` → `{ "message": "Signed in", "token": "<jwt>" }`
- `400` → invalid input
- `401` → `{ "message": "Invalid Credentials" }`

#### Current user (protected)

```http
GET /api/me
```

- `200` → `{ "username": "alice" }`
- `401` → missing/invalid token
- `404` → user not found

### Content

#### Add content (protected)

```http
POST /api/content
```

```json
{
  "title": "TypeScript Docs",
  "link": "https://www.typescriptlang.org/",
  "type": "article",
  "description": "Optional notes about this link",
  "tags": ["typescript", "docs"]
}
```

- `title`: required, 1–120 characters
- `link`: required, valid URL
- `type`: one of `image`, `video`, `article`, `audio`
- `description`: optional, up to 1000 characters
- `tags`: optional array; up to 10 unique tags after normalization, each 2–30 characters
- `201` → `{ "message": "Content Added Successfully", "content": { ... } }`

#### Get content (protected)

```http
GET /api/content
```

Returns the signed-in user's content, newest first:

```json
{ "content": [ { "_id": "...", "title": "...", "link": "...", "type": "article", "description": "...", "tags": ["..."], "createdAt": "...", "updatedAt": "..." } ] }
```

#### Delete one item (protected)

```http
DELETE /api/content/:id
```

- `200` → `{ "message": "Content deleted", "id": "<id>" }`
- `400` → invalid content id
- `404` → content not found or owned by another user

#### Delete all content (protected)

```http
DELETE /api/content
```

- `200` → `{ "message": "content deleted" | "No content found", "deletedCount": <number> }`

### Sharing

#### Create or fetch share link (protected)

```http
POST /api/brain/share
```

Creates a 48-character share hash for the signed-in user if one does not already exist, then returns the existing or new link:

- `200` → `{ "shareLink": "<hash>" }`
- The frontend shared URL is `<frontend-origin>/brain/<hash>`

#### View a shared brain (public)

```http
GET /api/brain/:shareLink
```

- `200` → `{ "content": [ ... ], "username": "alice" }` (content newest first)
- `404` → `{ "message": "Share link not found" }`

#### Import a shared brain (protected)

```http
POST /api/brain/:shareLink/import
```

Copies the shared owner's items into the signed-in user's brain, preserving title, link, type, description, and tags. Items whose link already exists in the importer's brain (including duplicates within the shared brain) are skipped.

- `200` → `{ "message": "Imported 3 items into your Second Brain", "importedCount": 3 }`
- `200` → `{ "message": "All shared items are already in your Second Brain", "importedCount": 0 }`
- `200` → `{ "message": "Nothing to import yet", "importedCount": 0 }` (owner has no content)
- `400` → `{ "message": "You cannot import your own shared brain" }`
- `401` → missing/invalid token
- `404` → `{ "message": "Share link not found" }`

### Error Handling

Errors return a JSON body with a `message` field:

```json
{ "message": "Invalid Inputs" }
```

- `400` — validation error or malformed JSON body (`"Invalid JSON body"`)
- `401` — missing or invalid token, or invalid sign-in credentials
- `404` — route, content, user, or share link not found (`"Route not found"` for unknown routes)
- `409` — username already taken
- `500` — internal server error

## NPM Scripts

### Backend (`Backend/`)

| Script | Description |
| --- | --- |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled server (`node dist/index.js`) |
| `npm run dev` | Build and start the server |

### Frontend (`frontend/`)

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production (`dist/`) |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Security Notes

- Passwords are hashed with bcrypt before storage.
- Authentication tokens are verified by middleware on protected routes and expire after 7 days.
- CORS allows only the origin configured in `FRONTEND_URL`.
- Keep `JWT_SECRET`, `.env` files, and database credentials private; never commit them.
- Vercel and Render provide HTTPS in production. For higher-traffic deployments, consider adding rate limiting on authentication endpoints.

## License

No license has been specified for this project yet.
