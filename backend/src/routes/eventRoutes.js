
import { Router } from 'express';

import {
  requireAuth,
  requireAdmin,
} from '../middleware/auth.js';

import { validate } from '../middleware/validate.js';

import {
  eventSchema,
  eventUpdateSchema,
  ticketsSchema,
  seatsSchema,
} from '../validators/schemas.js';

import {
  listEvents,
  searchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
} from '../controllers/eventController.js';

import { book } from '../controllers/bookingController.js';

const router = Router();

// ============================================
// PUBLIC ROUTES
// ============================================

// View upcoming events without logging in
router.get('/', listEvents);

// Search and filter events without logging in
router.get('/search', searchEvents);

// ============================================
// ADMIN ROUTES
// ============================================

// Create an event
router.post(
  '/',
  requireAuth,
  requireAdmin,
  validate(eventSchema),
  createEvent
);

// Update an event
router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validate(eventUpdateSchema),
  updateEvent
);

// Delete an event
router.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  deleteEvent
);

// Add more seats to an event
router.post(
  '/:id/add-seats',
  requireAuth,
  requireAdmin,
  validate(seatsSchema),
  addSeats
);

// ============================================
// AUTHENTICATED USER ROUTES
// ============================================

// Book tickets for an event
router.post(
  '/:id/book',
  requireAuth,
  validate(ticketsSchema),
  book
);

export default router;
