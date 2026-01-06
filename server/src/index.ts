import express from 'express';
import cors from 'cors';
import { uploadRouter } from './routes/upload';
import { projectRouter } from './routes/projects';
import { characterRouter } from './routes/characters';
import { sceneRouter } from './routes/scenes';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/upload', uploadRouter);
app.use('/api/projects', projectRouter);
app.use('/api/characters', characterRouter);
app.use('/api/scenes', sceneRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

