import { Router, type Request, type Response, type IRouter } from 'express';
import { isValidEmail } from '../utils/helpers.js';

const router: IRouter = Router();

// Store subscribed emails in memory (for demo purposes)
// In production, this would be saved to a database
const subscribedEmails = new Set<string>();

// POST /api/newsletter/subscribe - Subscribe to newsletter
router.post('/subscribe', (req: Request, res: Response): void => {
  const { email } = req.body;

  // Validate email is provided
  if (!email || typeof email !== 'string') {
    res.status(400).json({
      success: false,
      error: 'Email is required',
    });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Validate email format
  if (!isValidEmail(normalizedEmail)) {
    res.status(400).json({
      success: false,
      error: 'Please enter a valid email address',
    });
    return;
  }

  // Check for duplicate subscription
  if (subscribedEmails.has(normalizedEmail)) {
    res.status(409).json({
      success: false,
      error: 'This email is already subscribed',
    });
    return;
  }

  // Add email to subscribers
  subscribedEmails.add(normalizedEmail);

  res.status(201).json({
    success: true,
    message: 'Thanks for subscribing! You\'ll receive our latest updates.',
  });
});

export default router;
