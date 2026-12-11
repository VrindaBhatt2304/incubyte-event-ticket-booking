import Booking from "../models/Booking.js";
import { asyncHandler } from "../utils/errors.js";
import { bookTickets, cancelBooking } from "../services/bookingService.js";
export const book = asyncHandler(async (req, res) => {
  const booking = await bookTickets(
    req.params.id,
    req.user.id,
    req.body.tickets,
  );
  res.status(201).json({ booking });
});
export const myBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user.id })
    .populate("event", "name venue category date price code")
    .sort({ bookedAt: -1 });
  res.json({ bookings });
});
export const cancel = asyncHandler(async (req, res) => {
  const booking = await cancelBooking(req.params.id, req.user.id);
  res.json({ booking });
});
