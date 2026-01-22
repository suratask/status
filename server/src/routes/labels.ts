import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Get all labels
router.get('/', async (req, res) => {
  try {
    const labels = await prisma.label.findMany({
      include: {
        _count: {
          select: { reminders: true },
        },
      },
    });

    res.json(labels);
  } catch (error) {
    console.error('Error fetching labels:', error);
    res.status(500).json({ error: 'Failed to fetch labels' });
  }
});

export default router;
