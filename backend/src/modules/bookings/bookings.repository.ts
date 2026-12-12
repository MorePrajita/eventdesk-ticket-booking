import mongoose from "mongoose";
import { BookingDocument, BookingModel, BookingStatus } from "./booking.model";

export interface CreateBookingRecordInput {
  eventId: string;
  userId: string;
  quantity: number;
  totalAmount: number;
  status: BookingStatus;
}

export interface BookingsRepository {
  create(input: CreateBookingRecordInput): Promise<BookingDocument>;
  findByUserId(userId: string): Promise<BookingDocument[]>;
  findById(id: string): Promise<BookingDocument | null>;
  updateStatus(id: string, status: BookingStatus): Promise<BookingDocument | null>;
}

export class MongooseBookingsRepository implements BookingsRepository {
  async create(input: CreateBookingRecordInput): Promise<BookingDocument> {
    return BookingModel.create(input);
  }

  async findByUserId(userId: string): Promise<BookingDocument[]> {
    return BookingModel.find({ userId }).sort({ createdAt: -1 }).exec();
  }

  async findById(id: string): Promise<BookingDocument | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return BookingModel.findById(id).exec();
  }

  async updateStatus(
    id: string,
    status: BookingStatus
  ): Promise<BookingDocument | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return BookingModel.findByIdAndUpdate(id, { status }, { new: true }).exec();
  }
}