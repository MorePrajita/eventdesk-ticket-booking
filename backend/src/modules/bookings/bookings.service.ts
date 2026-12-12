import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "../../utils/app-error";
import { EventsRepository } from "../events/events.repository";
import { BookingDocument, BookingStatus } from "./booking.model";
import { BookingsRepository } from "./bookings.repository";

export interface CreateBookingInput {
  eventId: string;
  quantity: number;
}

export interface BookingResponse {
  id: string;
  eventId: string;
  userId: string;
  quantity: number;
  totalAmount: number;
  status: BookingStatus;
}

export function toBookingResponse(booking: BookingDocument): BookingResponse {
  return {
    id: booking._id.toString(),
    eventId: booking.eventId.toString(),
    userId: booking.userId.toString(),
    quantity: booking.quantity,
    totalAmount: booking.totalAmount,
    status: booking.status,
  };
}

export class BookingsService {
  constructor(
    private readonly bookingsRepository: BookingsRepository,
    private readonly eventsRepository: EventsRepository
  ) {}

  async getUserBookings(userId: string): Promise<BookingResponse[]> {
    const bookings = await this.bookingsRepository.findByUserId(userId);
    return bookings.map(toBookingResponse);
  }

  async cancelBooking(
    bookingId: string,
    userId: string
  ): Promise<BookingResponse> {
    const booking = await this.bookingsRepository.findById(bookingId);
    if (!booking) {
      throw new NotFoundError("Booking not found");
    }

    if (booking.userId.toString() !== userId) {
      throw new ForbiddenError("You can only cancel your own bookings");
    }

    if (booking.status !== "CONFIRMED") {
      throw new BadRequestError("Only confirmed bookings can be cancelled");
    }

    await this.eventsRepository.decrementSeats(
      booking.eventId.toString(),
      -booking.quantity
    );

    const updated = await this.bookingsRepository.updateStatus(
      bookingId,
      "CANCELLED"
    );
    if (!updated) {
      throw new NotFoundError("Booking not found");
    }

    return toBookingResponse(updated);
  }

  async createBooking(
    input: CreateBookingInput,
    userId: string
  ): Promise<BookingResponse> {
    if (typeof input?.eventId !== "string" || input.eventId.trim().length === 0) {
      throw new BadRequestError("Event ID is required");
    }

    if (
      typeof input?.quantity !== "number" ||
      !Number.isInteger(input.quantity) ||
      input.quantity < 1
    ) {
      throw new BadRequestError("Quantity must be a positive integer");
    }

    const eventId = input.eventId.trim();
    const existingEvent = await this.eventsRepository.findById(eventId);
    if (!existingEvent) {
      throw new NotFoundError("Event not found");
    }

    const updatedEvent = await this.eventsRepository.decrementSeats(
      eventId,
      input.quantity
    );
    if (!updatedEvent) {
      throw new BadRequestError("Not enough available seats");
    }

    const booking = await this.bookingsRepository.create({
      eventId,
      userId,
      quantity: input.quantity,
      totalAmount: existingEvent.price * input.quantity,
      status: "CONFIRMED",
    });

    return toBookingResponse(booking);
  }
}