import { Router, type Response, type IRouter } from 'express';
import { prisma } from '../db.js';
import { getParam } from '../utils/helpers.js';
import {
  requireAuth,
  requireRole,
  verifySponsorOwnership,
  type AuthRequest,
} from '../auth.js';

const router: IRouter = Router();

// ============================================================================
// PROTECTED CAMPAIGN ROUTES
// All routes require authentication via requireAuth middleware
// ============================================================================

/**
 * GET /api/campaigns - List campaigns for the authenticated sponsor
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires SPONSOR role (403 if not a sponsor)
 * - Only returns campaigns owned by the authenticated user's sponsor
 */
router.get(
  '/',
  requireAuth,
  requireRole(['SPONSOR']),
  async (req: AuthRequest, res: Response) => {
    try {
      const { status } = req.query;

      // Filter campaigns by the authenticated user's sponsorId
      // This ensures users can only see their own campaigns
      const campaigns = await prisma.campaign.findMany({
        where: {
          // SECURITY: Scope to user's own sponsor only
          sponsorId: req.user!.sponsorId,
          ...(status && { status: status as string as 'ACTIVE' | 'PAUSED' | 'COMPLETED' }),
        },
        include: {
          sponsor: { select: { id: true, name: true, logo: true } },
          _count: { select: { creatives: true, placements: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json(campaigns);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      res.status(500).json({ error: 'Failed to fetch campaigns' });
    }
  }
);

/**
 * GET /api/campaigns/:id - Get a single campaign with details
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires SPONSOR role (403 if not a sponsor)
 * - Verifies ownership - only the campaign owner can view (403 if not owner)
 * - Returns 404 if campaign doesn't exist
 */
router.get(
  '/:id',
  requireAuth,
  requireRole(['SPONSOR']),
  async (req: AuthRequest, res: Response) => {
    try {
      const id = getParam(req.params.id);

      // First, fetch the campaign to check existence and ownership
      const campaign = await prisma.campaign.findUnique({
        where: { id },
        include: {
          sponsor: true,
          creatives: true,
          placements: {
            include: {
              adSlot: true,
              publisher: { select: { id: true, name: true, category: true } },
            },
          },
        },
      });

      // Campaign not found - return 404
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found' });
        return;
      }

      // SECURITY: Verify user owns this campaign
      if (!verifySponsorOwnership(req, campaign.sponsorId)) {
        res.status(403).json({ error: 'Forbidden - You do not own this campaign' });
        return;
      }

      res.json(campaign);
    } catch (error) {
      console.error('Error fetching campaign:', error);
      res.status(500).json({ error: 'Failed to fetch campaign' });
    }
  }
);

/**
 * POST /api/campaigns - Create a new campaign
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires SPONSOR role (403 if not a sponsor)
 * - Campaign is automatically created for the authenticated user's sponsor
 */
router.post(
  '/',
  requireAuth,
  requireRole(['SPONSOR']),
  async (req: AuthRequest, res: Response) => {
    try {
      const {
        name,
        description,
        budget,
        cpmRate,
        cpcRate,
        startDate,
        endDate,
        targetCategories,
        targetRegions,
      } = req.body;

      // Validate required fields
      if (!name || !budget || !startDate || !endDate) {
        res.status(400).json({
          error: 'Name, budget, startDate, and endDate are required',
        });
        return;
      }

      // SECURITY: Use the authenticated user's sponsorId, not from request body
      // This prevents users from creating campaigns for other sponsors
      const sponsorId = req.user!.sponsorId;

      if (!sponsorId) {
        res.status(403).json({ error: 'User is not associated with a sponsor' });
        return;
      }

      const campaign = await prisma.campaign.create({
        data: {
          name,
          description,
          budget,
          cpmRate,
          cpcRate,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          targetCategories: targetCategories || [],
          targetRegions: targetRegions || [],
          // SECURITY: Always use authenticated user's sponsorId
          sponsorId,
        },
        include: {
          sponsor: { select: { id: true, name: true } },
        },
      });

      res.status(201).json(campaign);
    } catch (error) {
      console.error('Error creating campaign:', error);
      res.status(500).json({ error: 'Failed to create campaign' });
    }
  }
);

/**
 * PUT /api/campaigns/:id - Update a campaign
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires SPONSOR role (403 if not a sponsor)
 * - Verifies ownership - only the campaign owner can update (403 if not owner)
 * - Returns 404 if campaign doesn't exist
 */
router.put(
  '/:id',
  requireAuth,
  requireRole(['SPONSOR']),
  async (req: AuthRequest, res: Response) => {
    try {
      const id = getParam(req.params.id);

      // First, check if campaign exists and verify ownership
      const existingCampaign = await prisma.campaign.findUnique({
        where: { id },
        select: { sponsorId: true },
      });

      if (!existingCampaign) {
        res.status(404).json({ error: 'Campaign not found' });
        return;
      }

      // SECURITY: Verify user owns this campaign
      if (!verifySponsorOwnership(req, existingCampaign.sponsorId)) {
        res.status(403).json({ error: 'Forbidden - You do not own this campaign' });
        return;
      }

      // Extract updateable fields from request body
      const { name, description, budget, cpmRate, cpcRate, startDate, endDate, status } = req.body;

      const campaign = await prisma.campaign.update({
        where: { id },
        data: {
          ...(name !== undefined && { name }),
          ...(description !== undefined && { description }),
          ...(budget !== undefined && { budget }),
          ...(cpmRate !== undefined && { cpmRate }),
          ...(cpcRate !== undefined && { cpcRate }),
          ...(startDate !== undefined && { startDate: new Date(startDate) }),
          ...(endDate !== undefined && { endDate: new Date(endDate) }),
          ...(status !== undefined && { status }),
        },
        include: {
          sponsor: { select: { id: true, name: true } },
        },
      });

      res.json(campaign);
    } catch (error) {
      console.error('Error updating campaign:', error);
      res.status(500).json({ error: 'Failed to update campaign' });
    }
  }
);

/**
 * DELETE /api/campaigns/:id - Delete a campaign
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires SPONSOR role (403 if not a sponsor)
 * - Verifies ownership - only the campaign owner can delete (403 if not owner)
 * - Returns 404 if campaign doesn't exist
 */
router.delete(
  '/:id',
  requireAuth,
  requireRole(['SPONSOR']),
  async (req: AuthRequest, res: Response) => {
    try {
      const id = getParam(req.params.id);

      // First, check if campaign exists and verify ownership
      const existingCampaign = await prisma.campaign.findUnique({
        where: { id },
        select: { sponsorId: true },
      });

      if (!existingCampaign) {
        res.status(404).json({ error: 'Campaign not found' });
        return;
      }

      // SECURITY: Verify user owns this campaign
      if (!verifySponsorOwnership(req, existingCampaign.sponsorId)) {
        res.status(403).json({ error: 'Forbidden - You do not own this campaign' });
        return;
      }

      await prisma.campaign.delete({ where: { id } });

      // Return 204 No Content on successful delete (RESTful convention)
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting campaign:', error);
      res.status(500).json({ error: 'Failed to delete campaign' });
    }
  }
);

export default router;
