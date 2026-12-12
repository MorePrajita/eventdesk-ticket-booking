import { Types } from "mongoose";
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
  create(input: CreateEventRecordInput): Promise<EventDocument>;
  findAll(): Promise<EventDocument[]>;
  findById(id: string): Promise<EventDocument | null>;
}

export class MongooseEventsRepository implements EventsRepository {
  async create(input: CreateEventRecordInput): Promise<EventDocument> {
    return EventModel.create(input);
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
}