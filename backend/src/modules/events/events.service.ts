import { EventsRepository } from "./events.repository";
import { EventDocument } from "./event.model";

export interface CreateEventInput {
  title: string;
  description: string;
  venue: string;
  date: string | Date;
  price: number;
  totalSeats: number;
}

export interface EventResponse {
  id: string;
  title: string;
  description: string;
  venue: string;
  date: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  createdBy: string;
}

export function toEventResponse(event: EventDocument): EventResponse {
  return {
    id: event._id.toString(),
    title: event.title,
    description: event.description,
    venue: event.venue,
    date: event.date.toISOString(),
    price: event.price,
    totalSeats: event.totalSeats,
    availableSeats: event.availableSeats,
    createdBy: event.createdBy.toString(),
  };
}

export class EventsService {
  constructor(private readonly eventsRepository: EventsRepository) {}

  async createEvent(
    input: CreateEventInput,
    adminUserId: string
  ): Promise<EventResponse> {
    const event = await this.eventsRepository.create({
      title: input.title.trim(),
      description: input.description.trim(),
      venue: input.venue.trim(),
      date: new Date(input.date),
      price: input.price,
      totalSeats: input.totalSeats,
      availableSeats: input.totalSeats,
      createdBy: adminUserId,
    });

    return toEventResponse(event);
  }
}