import { BadRequestError, NotFoundError } from "../../utils/app-error";
import { EventDocument } from "./event.model";
import { EventsRepository } from "./events.repository";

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
  const isoDate =
    event.date instanceof Date
      ? event.date.toISOString()
      : new Date(event.date).toISOString();

  return {
    id: event._id.toString(),
    title: event.title,
    description: event.description,
    venue: event.venue,
    date: isoDate,
    price: event.price,
    totalSeats: event.totalSeats,
    availableSeats: event.availableSeats,
    createdBy: event.createdBy.toString(),
  };
}

function validateCreateEventInput(input: CreateEventInput): {
  title: string;
  description: string;
  venue: string;
  date: Date;
  price: number;
  totalSeats: number;
} {
  if (typeof input?.title !== "string" || input.title.trim().length === 0) {
    throw new BadRequestError("Title is required");
  }

  if (
    typeof input?.description !== "string" ||
    input.description.trim().length === 0
  ) {
    throw new BadRequestError("Description is required");
  }

  if (typeof input?.venue !== "string" || input.venue.trim().length === 0) {
    throw new BadRequestError("Venue is required");
  }

  const parsedDate =
    input?.date instanceof Date ? input.date : new Date(input?.date ?? "");
  if (Number.isNaN(parsedDate.getTime())) {
    throw new BadRequestError("Valid event date is required");
  }

  if (
    typeof input?.price !== "number" ||
    Number.isNaN(input.price) ||
    !Number.isFinite(input.price) ||
    input.price < 0
  ) {
    throw new BadRequestError("Price must be a non-negative number");
  }

  if (
    typeof input?.totalSeats !== "number" ||
    !Number.isInteger(input.totalSeats) ||
    input.totalSeats <= 0
  ) {
    throw new BadRequestError("Total seats must be a positive integer");
  }

  return {
    title: input.title.trim(),
    description: input.description.trim(),
    venue: input.venue.trim(),
    date: parsedDate,
    price: input.price,
    totalSeats: input.totalSeats,
  };
}

export class EventsService {
  constructor(private readonly eventsRepository: EventsRepository) {}

  async createEvent(
    input: CreateEventInput,
    adminUserId: string
  ): Promise<EventResponse> {
    const validated = validateCreateEventInput(input);

    const event = await this.eventsRepository.create({
      ...validated,
      availableSeats: validated.totalSeats,
      createdBy: adminUserId,
    });

    return toEventResponse(event);
  }

  async listEvents(): Promise<EventResponse[]> {
    const events = await this.eventsRepository.findAll();
    return events.map(toEventResponse);
  }

  async getEventById(id: string): Promise<EventResponse> {
    const event = await this.eventsRepository.findById(id);
    if (!event) {
      throw new NotFoundError("Event not found");
    }

    return toEventResponse(event);
  }
}