import { Router } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

// Get all projects
router.get('/', async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            scenes: true,
            characters: true,
          },
        },
      },
    });

    res.json(projects.map(project => ({
      id: project.id,
      title: project.title,
      bookType: project.bookType,
      currentChunkIndex: project.currentChunkIndex,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      sceneCount: project._count.scenes,
      characterCount: project._count.characters,
    })));
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({
      error: 'Failed to fetch projects',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Get a single project with all related data
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        characters: {
          orderBy: { name: 'asc' },
        },
        scenes: {
          orderBy: { sceneNumber: 'asc' },
        },
      },
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({
      error: 'Failed to fetch project',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Delete a project
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.project.delete({
      where: { id },
    });

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({
      error: 'Failed to delete project',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export { router as projectRouter };

