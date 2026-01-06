# Quick Setup Guide

## Initial Setup

### 1. Backend Setup

```bash
cd server
npm install
```

Create `.env` file:
```
DATABASE_URL="file:./dev.db"
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3001
GEMINI_MODEL=gemini-1.5-flash
```

Initialize database:
```bash
npm run prisma:generate
npm run prisma:migrate
```

Start server:
```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd client
npm install
```

Start frontend:
```bash
npm run dev
```

## Getting Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and add it to `server/.env`

## First Run

1. Start the backend server (port 3001)
2. Start the frontend (port 5173)
3. Open http://localhost:5173 in your browser
4. Click "New Project" and upload a PDF
5. Click "Generate Characters" to extract characters
6. Select a scene and click "Generate" to create video prompts

## Troubleshooting

### Database Issues
- If you see Prisma errors, run `npm run prisma:generate` again
- Delete `dev.db` and run `npm run prisma:migrate` to reset

### API Errors
- Verify your `GEMINI_API_KEY` is correct in `.env`
- Check that the API key has proper permissions
- Ensure you have quota/credits available

### Port Conflicts
- Change `PORT` in `server/.env` if 3001 is in use
- Change port in `client/vite.config.ts` if 5173 is in use

