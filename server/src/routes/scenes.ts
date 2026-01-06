import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { geminiService } from '../lib/gemini';

const router = Router();

// Get all scenes for a project
router.get('/project/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;

    const scenes = await prisma.scene.findMany({
      where: { projectId },
      orderBy: { sceneNumber: 'asc' },
    });

    res.json(scenes);
  } catch (error) {
    console.error('Error fetching scenes:', error);
    res.status(500).json({
      error: 'Failed to fetch scenes',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Get a single scene
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const scene = await prisma.scene.findUnique({
      where: { id },
      include: {
        project: {
          include: {
            characters: true,
          },
        },
      },
    });

    if (!scene) {
      return res.status(404).json({ error: 'Scene not found' });
    }

    res.json(scene);
  } catch (error) {
    console.error('Error fetching scene:', error);
    res.status(500).json({
      error: 'Failed to fetch scene',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Generate/regenerate scene prompt
router.post('/generate', async (req, res) => {
  try {
    const { sceneId, videoTool } = req.body;

    if (!sceneId || !videoTool) {
      return res.status(400).json({ error: 'sceneId and videoTool are required' });
    }

    const validTools = ['Runway', 'Pika', 'Kling', 'Luma'];
    if (!validTools.includes(videoTool)) {
      return res.status(400).json({ 
        error: `videoTool must be one of: ${validTools.join(', ')}` 
      });
    }

    // Fetch the scene with project and characters
    const scene = await prisma.scene.findUnique({
      where: { id: sceneId },
      include: {
        project: {
          include: {
            characters: true,
          },
        },
      },
    });

    if (!scene) {
      return res.status(404).json({ error: 'Scene not found' });
    }

    // Prepare character descriptions
    const characterDescriptions = scene.project.characters.map(char => ({
      name: char.name,
      visualDescription: char.visualDescription,
    }));

    // Call Gemini to generate the scene prompt
    const generatedData = await geminiService.generateScenePrompt(
      scene.originalTextChunk,
      characterDescriptions,
      videoTool as 'Runway' | 'Pika' | 'Kling' | 'Luma'
    );

    // Update the scene in the database
    const updatedScene = await prisma.scene.update({
      where: { id: sceneId },
      data: {
        status: 'GENERATED',
        visualPrompt: generatedData.visual_prompt,
        negativePrompt: generatedData.negative_prompt,
        audioScript: JSON.stringify(generatedData.audio_script),
        videoToolUsed: videoTool,
      },
    });

    res.json({
      scene: updatedScene,
      generatedData,
    });
  } catch (error) {
    console.error('Error generating scene:', error);
    res.status(500).json({
      error: 'Failed to generate scene prompt',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Update scene manually (for editing)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { visualPrompt, negativePrompt, audioScript, status } = req.body;

    const updateData: any = {};
    if (visualPrompt !== undefined) updateData.visualPrompt = visualPrompt;
    if (negativePrompt !== undefined) updateData.negativePrompt = negativePrompt;
    if (audioScript !== undefined) {
      // If it's already a string, use it; otherwise stringify
      updateData.audioScript = typeof audioScript === 'string' 
        ? audioScript 
        : JSON.stringify(audioScript);
    }
    if (status !== undefined) updateData.status = status;

    const updatedScene = await prisma.scene.update({
      where: { id },
      data: updateData,
    });

    res.json(updatedScene);
  } catch (error) {
    console.error('Error updating scene:', error);
    res.status(500).json({
      error: 'Failed to update scene',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export { router as sceneRouter };

