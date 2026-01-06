import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { geminiService } from '../lib/gemini';

const router = Router();

// Generate characters for a project
router.post('/generate', async (req, res) => {
  try {
    const { projectId } = req.body;

    if (!projectId) {
      return res.status(400).json({ error: 'projectId is required' });
    }

    // Fetch the project
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        scenes: {
          orderBy: { sceneNumber: 'asc' },
          take: 1, // Get first scene
        },
      },
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.scenes.length === 0) {
      return res.status(400).json({ error: 'Project has no scenes to analyze' });
    }

    // Get the first chunk of text
    const firstChunk = project.scenes[0].originalTextChunk;

    // Call Gemini to extract characters
    const charactersData = await geminiService.extractCharacters(firstChunk);

    // Delete existing characters for this project
    await prisma.character.deleteMany({
      where: { projectId },
    });

    // Save characters to database
    const createdCharacters = await Promise.all(
      charactersData.characters.map(char =>
        prisma.character.create({
          data: {
            projectId,
            name: char.name,
            visualDescription: char.visualDescription,
          },
        })
      )
    );

    res.json({
      characters: createdCharacters,
      message: `Successfully generated ${createdCharacters.length} characters`,
    });
  } catch (error) {
    console.error('Error generating characters:', error);
    res.status(500).json({
      error: 'Failed to generate characters',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Get characters for a project
router.get('/project/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;

    const characters = await prisma.character.findMany({
      where: { projectId },
      orderBy: { name: 'asc' },
    });

    res.json(characters);
  } catch (error) {
    console.error('Error fetching characters:', error);
    res.status(500).json({
      error: 'Failed to fetch characters',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export { router as characterRouter };

