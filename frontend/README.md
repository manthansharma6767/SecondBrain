# Second Brain — Frontend

React + TypeScript + Vite + Tailwind CSS client for Second Brain.

See the [root README](../README.md) for full project setup, features, and the backend API reference.

## Quick Start

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` and expects the backend API at `http://localhost:3000`. Override the API URL with `VITE_API_URL` in `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
