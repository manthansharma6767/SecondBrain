# Second Brain

Second Brain is a TypeScript backend for storing and retrieving personal content links. It provides authenticated user accounts and per-user content management backed by MongoDB.

> The repository currently contains a backend implementation. The `Frontend` directory is reserved for a future client application.

## Features

- User registration with password hashing
- User sign-in with JWT authentication
- Zod-based request validation
- MongoDB persistence with Mongoose
- User-specific content creation and retrieval
- Support for image, video, article, and audio links
- Optional tags for stored content
- Environment-based configuration

## Tech Stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Framework:** Express 5
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens
- **Password Security:** bcrypt
- **Validation:** Zod
- **Configuration:** dotenv

## Project Structure

```text
Second-Brain/
├── Backend/
│   ├── src/
│   │   ├── index.ts       # Express server and API routes
│   │   ├── middleware.ts  # JWT authentication middleware
│   │   └── db.ts          # MongoDB connection and schemas
│   ├── dist/              # Generated JavaScript output
│   ├── package.json
│   └── tsconfig.json
├── Frontend/              # Reserved for a future frontend
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- A MongoDB database (local or MongoDB Atlas)

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd Second-Brain
```

### 2. Install backend dependencies

```bash
cd Backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `Backend` directory:

```env
PORT=3000
DATABASE_URL=mongodb://localhost:27017/second-brain
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173
```

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | HTTP port. Defaults to `3000`. |
| `DATABASE_URL` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to verify authentication tokens. |
| `FRONTEND_URL` | No | Expected frontend origin for future CORS configuration. |

> Never commit `.env` files or real database credentials.

### 4. Build and run

```bash
npm run build
npm start
```

The server listens on `http://localhost:3000` by default.

For a build-and-start workflow:

```bash
npm run dev
```

## API Reference

All request and response bodies use JSON.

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

- Username: 3–10 characters
- Password: 3–20 characters
- Returns `403` when the username already exists or input is invalid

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

Returns a JWT token on success:

```json
{
  "message": "Signed in",
  "token": "<jwt>"
}
```

### Content

Protected content routes expect the JWT in a `token` request header:

```http
token: <jwt>
```

#### Add content

```http
POST /api/content
```

```json
{
  "title": "TypeScript Docs",
  "link": "https://www.typescriptlang.org/",
  "type": "article",
  "tags": ["typescript", "docs"]
}
```

- `type` must be one of: `image`, `video`, `article`, or `audio`
- `tags` is optional
- Each tag must contain 3–20 characters

#### Get user content

```http
GET /api/content
```

Returns content belonging to the authenticated user.

## NPM Scripts

| Script | Description |
| --- | --- |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled server |
| `npm run dev` | Build and run the server |

## Current Status

The backend currently implements authentication and basic content storage/retrieval. The following routes are present but not yet implemented:

- `DELETE /api/content`
- `POST /api/brain/share`
- `GET /api/brain/:shareLink`

The frontend is not yet included in this repository.

Known integration issues:

- The sign-in route currently signs tokens with a hard-coded secret, while middleware verifies tokens using `JWT_SECRET`.
- The content creation route currently reads a different request property than the authentication middleware sets.

## Security Notes

- Passwords are hashed with bcrypt before storage.
- Authentication tokens are checked by middleware on protected routes.
- Keep `JWT_SECRET` long, random, and private.
- Use a restricted MongoDB user and network configuration in production.
- Add HTTPS, rate limiting, request-size controls, and production CORS policy before public deployment.

## Contributing

1. Create a feature branch.
2. Make focused changes.
3. Run `npm run build` from the `Backend` directory.
4. Open a pull request with a clear description and validation steps.

## License

No license has been specified for this project yet.
