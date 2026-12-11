import Event from "../models/Event.js";
import { HttpError, asyncHandler, validObjectId } from "../utils/errors.js";
function duplicate(e) {
  if (e.code === 11000) throw new HttpError(409, "Event code already exists");
  throw e;
}
export const listEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({ date: { $gt: new Date() } }).sort({
    date: 1,
  });
  res.json({ events });
});
export const searchEvents = asyncHandler(async (req, res) => {
  const q = { date: { $gt: new Date() } };
  const { name, venue, category, startDate, endDate, minPrice, maxPrice } =
    req.query;
  const escape = (s) => s.replace(/[^a-zA-Z0-9 ]/g, (ch) => "\\\\" + ch);
  if (name) q.name = { $regex: escape(String(name)), $options: "i" };
  if (venue) q.venue = { $regex: escape(String(venue)), $options: "i" };
  if (category) q.category = category;
  if (startDate || endDate) {
    if (startDate) {
      const d = new Date(String(startDate));
      if (Number.isNaN(+d)) throw new HttpError(400, "Invalid startDate");
      q.date.$gte = d;
    }
    if (endDate) {
      const d = new Date(String(endDate));
      if (Number.isNaN(+d)) throw new HttpError(400, "Invalid endDate");
      q.date.$lte = d;
    }
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    q.price = {};
    if (minPrice !== undefined) q.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) q.price.$lte = Number(maxPrice);
    if (Object.values(q.price).some((v) => !Number.isFinite(v) || v < 0))
      throw new HttpError(400, "Invalid price range");
  }
  if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
    throw new HttpError(400, "Start date cannot exceed end date");
  }
  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    Number(minPrice) > Number(maxPrice)
  ) {
    throw new HttpError(400, "Minimum price cannot exceed maximum price");
  }

  res.json({ events: await Event.find(q).sort({ date: 1 }) });
});
export const createEvent = asyncHandler(async (req, res) => {
  try {
    const event = await Event.create(req.body);
    res.status(201).json({ event });
  } catch (e) {
    duplicate(e);
  }
});
export const updateEvent = asyncHandler(async (req, res) => {
  if (!validObjectId(req.params.id))
    throw new HttpError(400, "Invalid event ID");
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    );
    if (!event) throw new HttpError(404, "Event not found");
    res.json({ event });
  } catch (e) {
    duplicate(e);
  }
});
export const deleteEvent = asyncHandler(async (req, res) => {
  if (!validObjectId(req.params.id))
    throw new HttpError(400, "Invalid event ID");
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) throw new HttpError(404, "Event not found");
  res.json({ message: "Event deleted" });
});
export const addSeats = asyncHandler(async (req, res) => {
  if (!validObjectId(req.params.id))
    throw new HttpError(400, "Invalid event ID");
  const event = await Event.findByIdAndUpdate(
    req.params.id,
    { $inc: { seatsAvailable: req.body.seats } },
    { new: true },
  );
  if (!event) throw new HttpError(404, "Event not found");
  res.json({ event });
});
