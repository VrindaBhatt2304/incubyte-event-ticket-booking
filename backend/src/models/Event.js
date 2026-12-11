import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["concert", "conference", "sports", "theatre", "other"],
    },
    date: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    seatsAvailable: { type: Number, required: true, min: 0 },
    description: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
  },
  { timestamps: true },
);
schema.index({ date: 1 });
export default mongoose.model("Event", schema);
