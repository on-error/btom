# Book-to-Video Automation Tool

A full-stack TypeScript application that automates the conversion of books (PDFs) into video generation prompts using Google Gemini API.

## Architecture

- **Backend** (`/server`): Node.js/Express server with SQLite database (Prisma ORM)
- **Frontend** (`/client`): React (Vite) application with Tailwind CSS

## Features

- Upload PDF files and extract text
- Automatically chunk text into logical scenes
- Extract character descriptions using AI
- Generate video prompts optimized for different video tools (Runway, Pika, Kling, Luma)
- Edit and manage scenes with a three-panel interface
- Persistent storage using SQLite

## Setup

### Prerequisites

- Node.js 18+ and npm
- Google Gemini API key

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```bash
cp .env.example .env
```

4. Add your Gemini API key to `.env`:
```
DATABASE_URL="file:./dev.db"
GEMINI_API_KEY=your_actual_api_key_here
PORT=3001
```

5. Initialize the database:
```bash
npm run prisma:generate
npm run prisma:migrate
```

6. Start the development server:
```bash
npm run dev
```

The server will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

1. **Create a Project**: Click "New Project" and upload a PDF file. Select the book type (Fiction/Non-Fiction).

2. **Generate Characters**: After uploading, click "Generate Characters" to extract character descriptions from the first scene.

3. **Generate Scene Prompts**: 
   - Select a target video tool (Runway, Pika, Kling, or Luma)
   - Click on a scene from the left panel
   - Click "Generate" to create video prompts using AI
   - Edit the generated prompts if needed
   - Click "Save Changes" to persist your edits

4. **View Characters**: The right panel shows all extracted characters with their visual descriptions.

## API Endpoints

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get project details
- `DELETE /api/projects/:id` - Delete a project

### Upload
- `POST /api/upload` - Upload PDF and create project

### Characters
- `POST /api/characters/generate` - Generate characters for a project
- `GET /api/characters/project/:projectId` - Get characters for a project

### Scenes
- `GET /api/scenes/project/:projectId` - Get all scenes for a project
- `GET /api/scenes/:id` - Get a single scene
- `POST /api/scenes/generate` - Generate/regenerate scene prompt
- `PUT /api/scenes/:id` - Update scene manually

## Database

The application uses SQLite with Prisma ORM. The database file (`dev.db`) is stored in the server directory and persists all data locally.

## Tech Stack

### Backend
- Node.js + Express
- TypeScript
- Prisma ORM
- SQLite
- Google Generative AI SDK
- pdf-parse
- multer

### Frontend
- React 18
- Vite
- TypeScript
- Tailwind CSS
- TanStack Query (React Query)
- Axios

## License

ISC

