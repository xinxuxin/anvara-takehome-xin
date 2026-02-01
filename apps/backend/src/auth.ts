import { type Request, type Response, type NextFunction } from 'express';
import { betterAuth } from 'better-auth';
import { Pool } from 'pg';
import { prisma } from './db.js';

// ============================================================================
// BETTER AUTH CONFIGURATION
// ============================================================================

// Initialize Better Auth with the same configuration as frontend
// This allows the backend to validate sessions created by the frontend
const connectionString = process.env.DATABASE_URL;

// Create auth instance only if DATABASE_URL is available
// This prevents errors during build/typecheck when env vars aren't set
const auth = connectionString
  ? betterAuth({
      database: new Pool({ connectionString }),
      secret: process.env.BETTER_AUTH_SECRET || 'fallback-secret-for-dev',
      baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3847',
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
      },
      advanced: {
        disableCSRFCheck: true,
      },
    })
  : null;

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

// Extended Request interface with authenticated user information
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'SPONSOR' | 'PUBLISHER' | null;
    // User's associated sponsor ID (if role is SPONSOR)
    sponsorId?: string;
    // User's associated publisher ID (if role is PUBLISHER)
    publisherId?: string;
  };
}

// ============================================================================
// AUTHENTICATION MIDDLEWARE
// ============================================================================

/**
 * requireAuth - Authentication middleware for protected routes
 *
 * This middleware:
 * 1. Extracts session cookie from the request
 * 2. Validates the session using Better Auth
 * 3. Looks up the user's sponsorId/publisherId from the database
 * 4. Attaches user info to req.user
 * 5. Returns 401 Unauthorized if no valid session
 *
 * Usage: router.get('/protected', requireAuth, handler)
 */
export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Check if auth is initialized (DATABASE_URL is required)
    if (!auth) {
      res.status(500).json({ error: 'Authentication service not configured' });
      return;
    }

    // Get session from Better Auth using the request headers/cookies
    // Better Auth expects a standard Request object with headers
    const session = await auth.api.getSession({
      headers: req.headers as unknown as Headers,
    });

    // No valid session found - return 401 Unauthorized
    if (!session?.user) {
      res.status(401).json({ error: 'Unauthorized - Please log in' });
      return;
    }

    // Look up user's role and associated IDs from the database
    const userId = session.user.id;

    // Check if user is a sponsor
    const sponsor = await prisma.sponsor.findUnique({
      where: { userId },
      select: { id: true },
    });

    // Check if user is a publisher
    const publisher = await prisma.publisher.findUnique({
      where: { userId },
      select: { id: true },
    });

    // Determine user's role based on database records
    let role: 'SPONSOR' | 'PUBLISHER' | null = null;
    if (sponsor) role = 'SPONSOR';
    else if (publisher) role = 'PUBLISHER';

    // Attach user info to request for use in route handlers
    req.user = {
      id: session.user.id,
      email: session.user.email,
      role,
      sponsorId: sponsor?.id,
      publisherId: publisher?.id,
    };

    // Continue to the next middleware/handler
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
}

// ============================================================================
// ROLE-BASED AUTHORIZATION MIDDLEWARE
// ============================================================================

/**
 * requireRole - Authorization middleware for role-restricted routes
 *
 * Use after requireAuth to ensure user has a specific role.
 * Returns 403 Forbidden if user doesn't have the required role.
 *
 * Usage: router.get('/sponsor-only', requireAuth, requireRole(['SPONSOR']), handler)
 */
export function requireRole(allowedRoles: Array<'SPONSOR' | 'PUBLISHER'>) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    // Check if user is authenticated and has a role
    if (!req.user || !req.user.role || !allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'Forbidden - Insufficient permissions' });
      return;
    }
    next();
  };
}

// ============================================================================
// OWNERSHIP VERIFICATION HELPERS
// ============================================================================

/**
 * verifySponsorOwnership - Check if the authenticated user owns a sponsor resource
 *
 * @param req - The authenticated request
 * @param sponsorId - The sponsorId to check ownership for
 * @returns true if user owns the resource, false otherwise
 */
export function verifySponsorOwnership(req: AuthRequest, sponsorId: string): boolean {
  return req.user?.sponsorId === sponsorId;
}

/**
 * verifyPublisherOwnership - Check if the authenticated user owns a publisher resource
 *
 * @param req - The authenticated request
 * @param publisherId - The publisherId to check ownership for
 * @returns true if user owns the resource, false otherwise
 */
export function verifyPublisherOwnership(req: AuthRequest, publisherId: string): boolean {
  return req.user?.publisherId === publisherId;
}
