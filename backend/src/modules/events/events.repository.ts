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
}

export class MongooseEventsRepository implements EventsRepository {
  async create(input: CreateEventRecordInput): Promise<EventDocument> {
    return EventModel.create(input);
  }
}