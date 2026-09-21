import { Router, Request, Response } from 'express';
import { prisma } from '../config/database';
import { authMiddleware, optionalAuthMiddleware, AuthRequest } from '../middleware/auth';
import { runSimulation } from '../services/simulation/engine';

export const simulationsRouter = Router();

// POST /simulations — Create and optionally run a simulation
simulationsRouter.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { name, scenarioId, config, autoRun = false } = req.body;

    const scenario = await prisma.scenario.findUnique({ where: { id: scenarioId } });
    if (!scenario) {
      res.status(404).json({ success: false, error: 'Scenario not found' });
      return;
    }

    const simulation = await prisma.simulation.create({
      data: {
        name: name || `${scenario.name} Simulation`,
        userId: req.userId!,
        scenarioId,
        config: config || {},
        status: 'PENDING',
      },
    });

    if (autoRun) {
      runSimulation(simulation.id).catch((err) => {
        console.error(`Simulation ${simulation.id} failed:`, err);
      });
    }

    res.status(201).json({ success: true, data: simulation });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to create simulation' });
  }
});

// POST /simulations/:id/run — Start/run a simulation
simulationsRouter.post('/:id/run', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const simulation = await prisma.simulation.findUnique({
      where: { id: req.params.id as string },
      include: { scenario: true },
    });

    if (!simulation) {
      res.status(404).json({ success: false, error: 'Simulation not found' });
      return;
    }

    if (simulation.status === 'RUNNING') {
      res.status(400).json({ success: false, error: 'Simulation is already running' });
      return;
    }

    // Run simulation asynchronously
    runSimulation(simulation.id).catch((err) => {
      console.error(`Simulation ${simulation.id} failed:`, err);
    });

    res.json({ success: true, message: 'Simulation started' });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to run simulation' });
  }
});

// POST /simulations/client-save — Save results from client-side simulation run
// Uses optional auth: if logged in, associates with user and tracks in stats; if guest, skips user link gracefully.
simulationsRouter.post('/client-save', optionalAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { name, config, results, duration } = req.body;

    if (!config || !results) {
      res.status(400).json({ success: false, error: 'Missing config or results' });
      return;
    }

    // Find default scenario to link to
    const defaultScenario = await prisma.scenario.findFirst();
    if (!defaultScenario) {
      res.status(500).json({ success: false, error: 'No scenarios found in database' });
      return;
    }

    // Resolve user ID
    let targetUserId = req.userId;
    if (!targetUserId) {
      const firstUser = await prisma.user.findFirst();
      if (firstUser) targetUserId = firstUser.id;
    }

    if (!targetUserId) {
      res.status(400).json({ success: false, error: 'No valid user available' });
      return;
    }

    const simulation = await prisma.simulation.create({
      data: {
        name: name || 'Sandbox Wargame Run',
        userId: targetUserId,
        scenarioId: defaultScenario.id,
        config: config,
        results: results,
        status: 'COMPLETED',
        completedAt: new Date(),
        duration: Math.round(duration || 60),
      },
    });

    // Update user stats
    await prisma.user.update({
      where: { id: targetUserId },
      data: {
        simulationsRun: { increment: 1 },
        interceptionRate: results.interceptionRate || 0,
        totalCostSpent: { increment: results.totalCost || 0 },
      },
    });

    res.status(201).json({ success: true, data: simulation });
  } catch (err) {
    console.error('Failed to save client simulation:', err);
    res.status(500).json({ success: false, error: 'Failed to save client simulation' });
  }
});

// GET /simulations — List simulations (user's simulations if logged in, or recent public simulations if guest)
simulationsRouter.get('/', optionalAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', pageSize = '10', status } = req.query;
    const where: Record<string, unknown> = {};
    if (req.userId) {
      where.userId = req.userId;
    }
    if (status) where.status = status;

    const skip = (parseInt(page as string) - 1) * parseInt(pageSize as string);
    const take = parseInt(pageSize as string);

    const [simulations, total] = await Promise.all([
      prisma.simulation.findMany({
        where: where as any,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { scenario: { select: { name: true } } },
      }),
      prisma.simulation.count({ where: where as any }),
    ]);

    res.json({
      success: true,
      data: simulations,
      total,
      page: parseInt(page as string),
      pageSize: take,
      totalPages: Math.ceil(total / take),
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch simulations' });
  }
});

// GET /simulations/:id
simulationsRouter.get('/:id', optionalAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const simulation = await prisma.simulation.findUnique({
      where: { id: req.params.id as string },
      include: {
        scenario: true,
        events: { orderBy: { timestamp: 'asc' } },
      },
    });

    if (!simulation) {
      res.status(404).json({ success: false, error: 'Simulation not found' });
      return;
    }

    res.json({ success: true, data: simulation });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch simulation' });
  }
});

// GET /simulations/:id/replay
simulationsRouter.get('/:id/replay', optionalAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const replay = await prisma.replayData.findUnique({
      where: { simulationId: req.params.id as string },
    });

    if (!replay) {
      res.status(404).json({ success: false, error: 'Replay data not found' });
      return;
    }

    res.json({ success: true, data: replay });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch replay' });
  }
});

// GET /simulations/:id/report
simulationsRouter.get('/:id/report', optionalAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const simulation = await prisma.simulation.findUnique({
      where: { id: req.params.id as string },
      include: {
        scenario: true,
        analytics: true,
        events: { orderBy: { timestamp: 'asc' } },
      },
    });

    if (!simulation) {
      res.status(404).json({ success: false, error: 'Simulation not found' });
      return;
    }

    res.json({
      success: true,
      data: {
        simulation,
        results: simulation.results,
        analytics: simulation.analytics,
        eventCount: simulation.events.length,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to generate report' });
  }
});

// DELETE /simulations/:id
simulationsRouter.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.simulation.delete({ where: { id: req.params.id as string } });
    res.json({ success: true, message: 'Simulation deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to delete simulation' });
  }
});
