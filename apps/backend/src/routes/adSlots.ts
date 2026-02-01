import { Router, type Response, type IRouter } from 'express';
import { prisma } from '../db.js';
import { getParam } from '../utils/helpers.js';
import {
  requireAuth,
  requireRole,
  verifyPublisherOwnership,
  type AuthRequest,
} from '../auth.js';

const router: IRouter = Router();

// ============================================================================
// PROTECTED AD SLOT ROUTES
// All routes require authentication via requireAuth middleware
// ============================================================================

/**
 * GET /api/ad-slots - List ad slots for the authenticated publisher
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires PUBLISHER role (403 if not a publisher)
 * - Only returns ad slots owned by the authenticated user's publisher
 */
router.get(
  '/',
  requireAuth,
  requireRole(['PUBLISHER']),
  async (req: AuthRequest, res: Response) => {
    try {
      const { type, available } = req.query;

      // Filter ad slots by the authenticated user's publisherId
      // This ensures users can only see their own ad slots
      const adSlots = await prisma.adSlot.findMany({
        where: {
          // SECURITY: Scope to user's own publisher only
          publisherId: req.user!.publisherId,
          ...(type && {
            type: type as string as 'DISPLAY' | 'VIDEO' | 'NATIVE' | 'NEWSLETTER' | 'PODCAST',
          }),
          ...(available === 'true' && { isAvailable: true }),
        },
        include: {
          publisher: { select: { id: true, name: true, category: true, monthlyViews: true } },
          _count: { select: { placements: true } },
        },
        orderBy: { basePrice: 'desc' },
      });

      res.json(adSlots);
    } catch (error) {
      console.error('Error fetching ad slots:', error);
      res.status(500).json({ error: 'Failed to fetch ad slots' });
    }
  }
);

/**
 * GET /api/ad-slots/:id - Get a single ad slot with details
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires PUBLISHER role (403 if not a publisher)
 * - Verifies ownership - only the ad slot owner can view (403 if not owner)
 * - Returns 404 if ad slot doesn't exist
 */
router.get(
  '/:id',
  requireAuth,
  requireRole(['PUBLISHER']),
  async (req: AuthRequest, res: Response) => {
    try {
      const id = getParam(req.params.id);

      const adSlot = await prisma.adSlot.findUnique({
        where: { id },
        include: {
          publisher: true,
          placements: {
            include: {
              campaign: { select: { id: true, name: true, status: true } },
            },
          },
        },
      });

      // Ad slot not found - return 404
      if (!adSlot) {
        res.status(404).json({ error: 'Ad slot not found' });
        return;
      }

      // SECURITY: Verify user owns this ad slot
      if (!verifyPublisherOwnership(req, adSlot.publisherId)) {
        res.status(403).json({ error: 'Forbidden - You do not own this ad slot' });
        return;
      }

      res.json(adSlot);
    } catch (error) {
      console.error('Error fetching ad slot:', error);
      res.status(500).json({ error: 'Failed to fetch ad slot' });
    }
  }
);

/**
 * POST /api/ad-slots - Create a new ad slot
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires PUBLISHER role (403 if not a publisher)
 * - Ad slot is automatically created for the authenticated user's publisher
 */
router.post(
  '/',
  requireAuth,
  requireRole(['PUBLISHER']),
  async (req: AuthRequest, res: Response) => {
    try {
      // Extract fields that exist in the AdSlot schema
      const { name, description, type, basePrice, width, height, position } = req.body;

      // Validate required fields
      if (!name || !type || !basePrice) {
        res.status(400).json({
          error: 'Name, type, and basePrice are required',
        });
        return;
      }

      // SECURITY: Use the authenticated user's publisherId, not from request body
      // This prevents users from creating ad slots for other publishers
      const publisherId = req.user!.publisherId;

      if (!publisherId) {
        res.status(403).json({ error: 'User is not associated with a publisher' });
        return;
      }

      // Validate that basePrice is positive
      if (basePrice <= 0) {
        res.status(400).json({ error: 'basePrice must be a positive number' });
        return;
      }

      const adSlot = await prisma.adSlot.create({
        data: {
          name,
          description,
          type,
          basePrice,
          // SECURITY: Always use authenticated user's publisherId
          publisherId,
          // Optional fields for ad slot dimensions
          width,
          height,
          position,
        },
        include: {
          publisher: { select: { id: true, name: true } },
        },
      });

      res.status(201).json(adSlot);
    } catch (error) {
      console.error('Error creating ad slot:', error);
      res.status(500).json({ error: 'Failed to create ad slot' });
    }
  }
);

/**
 * PUT /api/ad-slots/:id - Update an ad slot
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires PUBLISHER role (403 if not a publisher)
 * - Verifies ownership - only the ad slot owner can update (403 if not owner)
 * - Returns 404 if ad slot doesn't exist
 */
router.put(
  '/:id',
  requireAuth,
  requireRole(['PUBLISHER']),
  async (req: AuthRequest, res: Response) => {
    try {
      const id = getParam(req.params.id);

      // First, check if ad slot exists and verify ownership
      const existingAdSlot = await prisma.adSlot.findUnique({
        where: { id },
        select: { publisherId: true },
      });

      if (!existingAdSlot) {
        res.status(404).json({ error: 'Ad slot not found' });
        return;
      }

      // SECURITY: Verify user owns this ad slot
      if (!verifyPublisherOwnership(req, existingAdSlot.publisherId)) {
        res.status(403).json({ error: 'Forbidden - You do not own this ad slot' });
        return;
      }

      // Extract updateable fields from request body
      const { name, description, type, basePrice, width, height, position, isAvailable } = req.body;

      const adSlot = await prisma.adSlot.update({
        where: { id },
        data: {
          ...(name !== undefined && { name }),
          ...(description !== undefined && { description }),
          ...(type !== undefined && { type }),
          ...(basePrice !== undefined && { basePrice }),
          ...(width !== undefined && { width }),
          ...(height !== undefined && { height }),
          ...(position !== undefined && { position }),
          ...(isAvailable !== undefined && { isAvailable }),
        },
        include: {
          publisher: { select: { id: true, name: true } },
        },
      });

      res.json(adSlot);
    } catch (error) {
      console.error('Error updating ad slot:', error);
      res.status(500).json({ error: 'Failed to update ad slot' });
    }
  }
);

/**
 * DELETE /api/ad-slots/:id - Delete an ad slot
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires PUBLISHER role (403 if not a publisher)
 * - Verifies ownership - only the ad slot owner can delete (403 if not owner)
 * - Returns 404 if ad slot doesn't exist
 */
router.delete(
  '/:id',
  requireAuth,
  requireRole(['PUBLISHER']),
  async (req: AuthRequest, res: Response) => {
    try {
      const id = getParam(req.params.id);

      // First, check if ad slot exists and verify ownership
      const existingAdSlot = await prisma.adSlot.findUnique({
        where: { id },
        select: { publisherId: true },
      });

      if (!existingAdSlot) {
        res.status(404).json({ error: 'Ad slot not found' });
        return;
      }

      // SECURITY: Verify user owns this ad slot
      if (!verifyPublisherOwnership(req, existingAdSlot.publisherId)) {
        res.status(403).json({ error: 'Forbidden - You do not own this ad slot' });
        return;
      }

      await prisma.adSlot.delete({ where: { id } });

      // Return 204 No Content on successful delete (RESTful convention)
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting ad slot:', error);
      res.status(500).json({ error: 'Failed to delete ad slot' });
    }
  }
);

/**
 * POST /api/ad-slots/:id/book - Book an ad slot (for sponsors)
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires SPONSOR role (403 if not a sponsor)
 * - Uses authenticated user's sponsorId for booking
 */
router.post(
  '/:id/book',
  requireAuth,
  requireRole(['SPONSOR']),
  async (req: AuthRequest, res: Response) => {
    try {
      const id = getParam(req.params.id);
      const { message } = req.body;

      // SECURITY: Use authenticated user's sponsorId
      const sponsorId = req.user!.sponsorId;

      if (!sponsorId) {
        res.status(403).json({ error: 'User is not associated with a sponsor' });
        return;
      }

      // Check if slot exists and is available
      const adSlot = await prisma.adSlot.findUnique({
        where: { id },
        include: { publisher: true },
      });

      if (!adSlot) {
        res.status(404).json({ error: 'Ad slot not found' });
        return;
      }

      if (!adSlot.isAvailable) {
        res.status(400).json({ error: 'Ad slot is no longer available' });
        return;
      }

      // Mark slot as unavailable
      const updatedSlot = await prisma.adSlot.update({
        where: { id },
        data: { isAvailable: false },
        include: {
          publisher: { select: { id: true, name: true } },
        },
      });

      // In a real app, you'd create a Placement record here
      console.log(`Ad slot ${id} booked by sponsor ${sponsorId}. Message: ${message || 'None'}`);

      res.json({
        success: true,
        message: 'Ad slot booked successfully!',
        adSlot: updatedSlot,
      });
    } catch (error) {
      console.error('Error booking ad slot:', error);
      res.status(500).json({ error: 'Failed to book ad slot' });
    }
  }
);

/**
 * POST /api/ad-slots/:id/unbook - Reset ad slot to available
 *
 * Security:
 * - Requires authentication (401 if not logged in)
 * - Requires PUBLISHER role (403 if not a publisher)
 * - Verifies ownership - only the ad slot owner can unbook
 */
router.post(
  '/:id/unbook',
  requireAuth,
  requireRole(['PUBLISHER']),
  async (req: AuthRequest, res: Response) => {
    try {
      const id = getParam(req.params.id);

      // Check ownership first
      const existingAdSlot = await prisma.adSlot.findUnique({
        where: { id },
        select: { publisherId: true },
      });

      if (!existingAdSlot) {
        res.status(404).json({ error: 'Ad slot not found' });
        return;
      }

      // SECURITY: Verify user owns this ad slot
      if (!verifyPublisherOwnership(req, existingAdSlot.publisherId)) {
        res.status(403).json({ error: 'Forbidden - You do not own this ad slot' });
        return;
      }

      const updatedSlot = await prisma.adSlot.update({
        where: { id },
        data: { isAvailable: true },
        include: {
          publisher: { select: { id: true, name: true } },
        },
      });

      res.json({
        success: true,
        message: 'Ad slot is now available again',
        adSlot: updatedSlot,
      });
    } catch (error) {
      console.error('Error unbooking ad slot:', error);
      res.status(500).json({ error: 'Failed to unbook ad slot' });
    }
  }
);

export default router;
