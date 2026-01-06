import { Router } from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import { prisma } from '../lib/prisma';
import { chunkText } from '../utils/textChunker';

const router = Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

router.post('/', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file provided' });
    }

    const { title, bookType } = req.body;

    if (!title || !bookType) {
      return res.status(400).json({ error: 'Title and bookType are required' });
    }

    if (bookType !== 'Fiction' && bookType !== 'Non-Fiction') {
      return res.status(400).json({ error: 'bookType must be "Fiction" or "Non-Fiction"' });
    }

    // Extract text from PDF
    const pdfData = await pdfParse(req.file.buffer);
    const fullText = pdfData.text;

    if (!fullText || fullText.trim().length === 0) {
      return res.status(400).json({ error: 'PDF contains no extractable text' });
    }

    // Chunk the text into scenes
    const textChunks = chunkText(fullText);

    // Create project
    const project = await prisma.project.create({
      data: {
        title,
        bookType,
        fullText,
        currentChunkIndex: 0,
      },
    });

    // Create scenes from chunks
    const scenes = await Promise.all(
      textChunks.map((chunk, index) =>
        prisma.scene.create({
          data: {
            projectId: project.id,
            sceneNumber: index + 1,
            originalTextChunk: chunk,
            status: 'PENDING',
          },
        })
      )
    );

    res.json({
      project: {
        id: project.id,
        title: project.title,
        bookType: project.bookType,
        currentChunkIndex: project.currentChunkIndex,
        createdAt: project.createdAt,
      },
      scenes: scenes.map(scene => ({
        id: scene.id,
        sceneNumber: scene.sceneNumber,
        status: scene.status,
        originalTextChunk: scene.originalTextChunk,
      })),
      totalScenes: scenes.length,
    });
  } catch (error) {
    console.error('Error processing PDF upload:', error);
    res.status(500).json({
      error: 'Failed to process PDF',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export { router as uploadRouter };

