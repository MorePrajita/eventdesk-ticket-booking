import mongoose, { Document, Schema, Types } from "mongoose";

export interface EventDocument extends Document {
  title: string;
  description: string;
  venue: string;
  date: Date;
  price: number;
  totalSeats: number;
  availableSeats: number;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<EventDocument>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, min: 1 },
    availableSeats: { type: Number, required: true, min: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const EventModel =
  mongoose.models.Event || mongoose.model<EventDocument>("Event", eventSchema);