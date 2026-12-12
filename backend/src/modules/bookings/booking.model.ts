import mongoose, { Document, Schema, Types } from "mongoose";

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface BookingDocument extends Document {
  eventId: Types.ObjectId;
  userId: Types.ObjectId;
  quantity: number;
  totalAmount: number;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<BookingDocument>(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    quantity: { type: Number, required: true, min: 1 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["CONFIRMED", "CANCELLED"],
      default: "CONFIRMED",
      required: true,
    },
  },
  { timestamps: true }
);

export const BookingModel =
  mongoose.models.Booking ||
  mongoose.model<BookingDocument>("Booking", bookingSchema);