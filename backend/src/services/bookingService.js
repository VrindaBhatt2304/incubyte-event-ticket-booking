import mongoose from "mongoose";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import { HttpError, validObjectId } from "../utils/errors.js";

function validateTicketQuantity(tickets) {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new HttpError(400, "Ticket count must be a positive integer");
  }
}
export async function bookTickets(eventId, userId, tickets) {
  if (!validObjectId(eventId)) {
    throw new HttpError(400, "Invalid event ID");
  }

  validateTicketQuantity(tickets);

  const session = await mongoose.startSession();

  try {
    let booking;
    await session.withTransaction(async () => {
      const event = await Event.findOneAndUpdate(
        {
          _id: eventId,
          date: { $gt: new Date() },
          seatsAvailable: { $gte: tickets },
        },
        { $inc: { seatsAvailable: -tickets } },
        { new: false, session },
      );
      if (!event) {
        const existing = await Event.findById(eventId).session(session);
        if (!existing) throw new HttpError(404, "Event not found");
        if (existing.date <= new Date())
          throw new HttpError(400, "Past events cannot be booked");
        throw new HttpError(409, "Not enough seats available");
      }
      const created = await Booking.create(
        [
          {
            user: userId,
            event: eventId,
            tickets,
            totalPrice: event.price * tickets,
            status: "confirmed",
            bookedAt: new Date(),
          },
        ],
        { session },
      );
      booking = created[0];
    });
    return booking;
  } finally {
    await session.endSession();
  }
}
export async function cancelBooking(bookingId, userId) {
  if (!validObjectId(bookingId)) throw new HttpError(400, "Invalid booking ID");
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const booking = await Booking.findById(bookingId).session(session);
      if (!booking) throw new HttpError(404, "Booking not found");
      if (String(booking.user) !== String(userId))
        throw new HttpError(403, "You can only cancel your own bookings");
      if (booking.status === "cancelled")
        throw new HttpError(409, "Booking already cancelled");
      const event = await Event.findById(booking.event).session(session);
      if (!event || event.date <= new Date())
        throw new HttpError(400, "Cannot cancel after the event starts");
      booking.status = "cancelled";
      await booking.save({ session });
      await Event.updateOne(
        { _id: event.id },
        { $inc: { seatsAvailable: booking.tickets } },
        { session },
      );
      result = booking;
    });
    return result;
  } finally {
    await session.endSession();
  }
}
