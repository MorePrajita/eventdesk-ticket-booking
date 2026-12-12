import mongoose, { Types } from "mongoose";
import { EventDocument, EventModel } from "./event.model";

export interface CreateEventRecordInput {
  title: string;
  description: string;
  venue: string;
  date: Date;
  price: number;
  totalSeats: number;
  availableSeats: number;
  createdBy: string;
}

export interface EventsRepository {
  decrementSeats(eventId: string, quantity: number): unknown;
  create(input: CreateEventRecordInput): Promise<EventDocument>;
  findAll(): Promise<EventDocument[]>;
  findById(id: string): Promise<EventDocument | null>;
}

export class MongooseEventsRepository implements EventsRepository {
  async create(input: CreateEventRecordInput): Promise<EventDocument> {
    return EventModel.create(input);
  }

  async incrementSeats(
    eventId: string,
    quantity: number
  ): Promise<EventDocument | null> {
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return null;
    }

    return EventModel.findByIdAndUpdate(
      eventId,
      { $inc: { availableSeats: quantity } },
      { new: true }
    ).exec();
  }

  async findAll(): Promise<EventDocument[]> {
    return EventModel.find().sort({ date: 1, createdAt: -1 }).exec();
  }

  async findById(id: string): Promise<EventDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    return EventModel.findById(id).exec();
  }
  async decrementSeats(
    eventId: string,
    quantity: number
  ): Promise<EventDocument | null> {
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return null;
    }

    return EventModel.findOneAndUpdate(
      { _id: eventId, availableSeats: { $gte: quantity } },
      { $inc: { availableSeats: -quantity } },
      { new: true }
    ).exec();
  }
}